---
summary: Kiểu trả về của action quyết định mã trạng thái và body. IActionResult và ActionResult<T> cho phép một action trả về nhiều kết quả khác nhau như 200 kèm dữ liệu, 404 hay 400, trong khi ActionResult<T> và TypedResults còn mô tả kiểu response cho OpenAPI.
---

# Lesson

### Các kiểu trả về

```csharp
// 1. Kiểu thường: luôn 200 (hoặc 204 khi null trong vài trường hợp). Không có cách nói "không tìm thấy".
public ProductDto Get(int id) => _service.Get(id);

// 2. IActionResult: trả về được mọi kết quả, nhưng công cụ không biết kiểu dữ liệu khi thành công.
public IActionResult Get(int id)
{
    var p = _service.Get(id);
    return p is null ? NotFound() : Ok(p);
}

// 3. ActionResult<T>: mọi kết quả, và biết rõ kiểu dữ liệu khi thành công.
public async Task<ActionResult<ProductDto>> Get(int id)
{
    var p = await _service.GetAsync(id);
    if (p is null) return NotFound();
    return p;                                // ngầm hiểu là 200 OK kèm p
}
```

`ActionResult<T>` là lựa chọn thường dùng cho action của API: dễ đọc, linh hoạt, và Swagger biết hình dạng response.

### Các method hỗ trợ trên `ControllerBase`

| Method | Mã | Dùng khi |
|---|---|---|
| `Ok(value)` | 200 | Đọc hoặc cập nhật thành công và trả dữ liệu |
| `CreatedAtAction(nameof(Get), new { id }, value)` | 201 + header `Location` | Tạo resource mới |
| `NoContent()` | 204 | Thành công nhưng không có gì để trả (xoá, cập nhật) |
| `BadRequest(...)` / `ValidationProblem(...)` | 400 | Dữ liệu đầu vào không hợp lệ |
| `Unauthorized()` | 401 | Chưa xác thực |
| `Forbid()` | 403 | Đã xác thực nhưng không có quyền |
| `NotFound()` | 404 | Resource không tồn tại |
| `Conflict()` | 409 | Xung đột trạng thái, ví dụ email trùng |
| `Problem(...)` | mặc định 500 | Lỗi dạng ProblemDetails |

### Minimal API: `TypedResults`

```csharp
app.MapGet("/api/products/{id:int}",
    async Task<Results<Ok<ProductDto>, NotFound>> (int id, IProductService s) =>
        await s.GetAsync(id) is { } p ? TypedResults.Ok(p) : TypedResults.NotFound());
```

`Results<Ok<ProductDto>, NotFound>` liệt kê mọi response có thể có ngay trong chữ ký, nên tài liệu OpenAPI và unit test đều thấy được.

### Bất đồng bộ

Lời gọi database và HTTP nên được await: `async Task<ActionResult<T>>`. Đừng bao giờ chặn bằng `.Result` hay `.Wait()`, vì nó giữ thread và có thể gây deadlock.

### Mô tả response

`[ProducesResponseType(StatusCodes.Status404NotFound)]` bổ sung các kết quả không rõ từ kiểu trả về, để Swagger sinh ra chính xác cho lập trình viên frontend.

# Common mistakes

- Trả `Ok(null)` hoặc `200` kèm `{ "error": ... }` thay vì mã trạng thái đúng.
- Trả `Ok()` sau khi tạo mới thay vì `CreatedAtAction` kèm `Location`.
- Trả entity EF thay vì DTO.
- Chặn lời gọi async bằng `.Result`.

# In practice

Code frontend và các API client rẽ nhánh theo mã trạng thái. Trả về kết quả chính xác (201, 204, 400, 404, 409) giúp API dễ đoán, và giúp code client tự sinh cùng tài liệu thực sự hữu ích.

# Question: ar-choose
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Hãy viết một action tạo sản phẩm. Nó trả 400 khi dữ liệu không hợp lệ, 409 nếu SKU đã tồn tại, và 201 kèm sản phẩm mới trong trường hợp còn lại.

## Answer
```csharp
[HttpPost]
[ProducesResponseType(StatusCodes.Status409Conflict)]
public async Task<ActionResult<ProductDto>> Create(CreateProductRequest request)
{
    // [ApiController] đã tự trả 400 nếu data annotation không đạt
    if (await _products.SkuExistsAsync(request.Sku))
        return Conflict(new ProblemDetails { Title = "SKU already exists" });

    var product = await _products.CreateAsync(request);
    return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
}
```

`[ApiController]` xử lý validation cơ bản bằng 400 tự động. Service kiểm tra quy tắc nghiệp vụ và action trả 409 Conflict. Khi thành công, `CreatedAtAction` trả 201 kèm header `Location` trỏ tới `GET /api/products/{id}` và DTO vừa tạo. Một unique index trên SKU nên được thêm để chặn race condition.

## Key points
- Kiểu trả về `ActionResult<T>`, async
- 400 qua validation
- 409 Conflict khi SKU trùng
- 201 với `CreatedAtAction` và Location
- Unique index làm lưới an toàn

## Why it matters
Cho thấy bạn ánh xạ được kết quả nghiệp vụ sang response HTTP trong code thật.

# Question: ar-actionresult
intent: Comparison
format: SingleChoice
difficulty: 2

## Prompt
Ưu điểm chính của `ActionResult<ProductDto>` so với `IActionResult` khi làm kiểu trả về của action là gì?

## Choices
- [ ] Chạy nhanh hơn lúc runtime :: Hiệu năng gần như như nhau.
- [x] Vẫn cho trả mọi kết quả như `NotFound()`, nhưng khai báo luôn kiểu khi thành công, nên có thể `return product;` và OpenAPI biết hình dạng response :: Đúng.
- [ ] Nó ngăn trả về mã lỗi :: Vẫn trả được mọi mã trạng thái.

## Answer
`ActionResult<T>` kết hợp cả hai: bạn có thể trả các kết quả hỗ trợ như `NotFound()` hoặc trả thẳng một `T` (thành 200 OK), và kiểu `T` được khai báo giúp Swagger và client biết kiểu body của response.

## Key points
- Kết quả linh hoạt cộng với response thành công có kiểu
- Tài liệu OpenAPI tốt hơn

## Why it matters
Một chi tiết thể hiện sự quan tâm tới người dùng API.
