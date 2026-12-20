---
summary: Status code cho client biết điều gì đã xảy ra với request của nó theo cách chuẩn hoá. Chọn đúng code giúp client phản ứng đúng mà không cần đọc body.
---

# Lesson

Mọi response HTTP đều bắt đầu bằng một **status code** ba chữ số. Chữ số đầu là nhóm:

| Khoảng | Ý nghĩa | Lỗi của ai |
|---|---|---|
| 2xx | Thành công | Không ai |
| 3xx | Chuyển hướng: tìm ở chỗ khác | Không ai |
| 4xx | Lỗi client: request sai | Của client |
| 5xx | Lỗi server: server thất bại | Của server |

### Các code bắt buộc phải biết

- **200 OK:** thành công, có body.
- **201 Created:** một tài nguyên đã được tạo; kèm header `Location` trỏ tới nó.
- **204 No Content:** thành công, không có gì trả về (thường sau khi xoá).
- **400 Bad Request:** request sai định dạng hoặc không qua được validation.
- **401 Unauthorized:** bạn chưa được xác thực: hãy đăng nhập trước. (Tên gọi gây hiểu lầm.)
- **403 Forbidden:** bạn đã được xác thực nhưng không được phép làm việc này.
- **404 Not Found:** tài nguyên không tồn tại.
- **409 Conflict:** request xung đột với trạng thái hiện tại, như email bị trùng.
- **500 Internal Server Error:** một lỗi bất ngờ ở server.

### Trong một controller ASP.NET Core

```csharp
[HttpPost]
public async Task<IActionResult> Create(CreateProductRequest request)
{
    if (await _products.ExistsAsync(request.Sku))
        return Conflict();                       // 409

    var product = await _products.AddAsync(request);
    return CreatedAtAction(nameof(Get), new { id = product.Id }, product); // 201
}

[HttpGet("{id}")]
public async Task<IActionResult> Get(int id)
{
    var product = await _products.FindAsync(id);
    return product is null ? NotFound() : Ok(product); // 404 hoặc 200
}
```

Lỗi validation ở controller có `[ApiController]` tự động trả về **400** với body ProblemDetails.

### Vì sao điều này quan trọng với client

Code của client rẽ nhánh theo status: thử lại khi 503, đưa người dùng tới trang đăng nhập khi 401, hiện lỗi từng trường khi 400. Một API trả `200` kèm `{ "error": "not found" }` buộc mọi client phải phân tích body và đoán.

# Common mistakes

- Trả 200 cho lỗi kèm thông báo lỗi trong body.
- Nhầm 401 (chưa đăng nhập) và 403 (đã đăng nhập, không được phép).
- Trả 500 cho input không hợp lệ, đổ lỗi cho server vì sai sót của client.
- Trả 404 hay 403 mà không cân nhắc có nên tiết lộ tài nguyên tồn tại hay không.

# In practice

Khi thiết kế một endpoint, hãy liệt kê các kết quả trước, thành công, input không hợp lệ, không tìm thấy, không được phép, xung đột, và gán cho mỗi cái một code. Danh sách đó trở thành cả logic controller lẫn tài liệu API của bạn.

# Question: http-401-403
intent: Comparison
format: SingleChoice
difficulty: 1

## Prompt
Một người dùng đã đăng nhập nhưng không có quyền admin gọi `DELETE /api/users/42`, endpoint yêu cầu role admin. API nên trả status code nào?

## Choices
- [ ] `401 Unauthorized` :: 401 nghĩa là "chưa xác thực". Người dùng này đã đăng nhập.
- [x] `403 Forbidden` :: Người dùng đã được xác thực nhưng không được phép thực hiện hành động này.
- [ ] `404 Not Found` :: Đôi khi được dùng để che giấu việc tài nguyên tồn tại, nhưng câu trả lời chuẩn cho lỗi thiếu quyền là 403.
- [ ] `400 Bad Request` :: Bản thân request có định dạng đúng.

## Answer
`403 Forbidden`: server biết người dùng là ai, nhưng họ không có quyền. `401` nghĩa là server không biết họ là ai, nên họ cần xác thực trước.

## Key points
- 401 = chưa xác thực
- 403 = đã xác thực nhưng không được phép

## Why it matters
Cặp status code bị nhầm lẫn nhiều nhất.

# Question: http-design-outcomes
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Bạn đang xây `POST /api/accounts` để đăng ký người dùng với email và mật khẩu. Liệt kê các kết quả có thể xảy ra và status code bạn sẽ trả cho mỗi kết quả.

## Answer
Đăng ký thành công trả `201 Created` với header `Location` cho tài khoản mới và body không chứa mật khẩu. Input không hợp lệ, như email sai định dạng hay mật khẩu yếu, trả `400 Bad Request` với chi tiết các trường bị lỗi, dưới dạng ProblemDetails. Email đã được đăng ký trả `409 Conflict`. Lỗi bất ngờ, như database bị sập, trả `500 Internal Server Error` với thông điệp chung chung trong khi chi tiết được ghi log ở server. Nếu đăng ký bị giới hạn tần suất, quá nhiều lần thử sẽ trả `429 Too Many Requests`.

## Key points
- 201 kèm Location khi thành công
- 400 kèm chi tiết từng trường cho lỗi validation
- 409 cho email trùng
- 500 cho lỗi bất ngờ, chi tiết chỉ trong log
- Không trả về mật khẩu

## Why it matters
Thiết kế kết quả trước là cách các API thực tế được đặc tả.

# Question: http-200-error
intent: Debugging
format: OpenEnded
difficulty: 2
parent: http-design-outcomes

## Prompt
Frontend hiện "Đã lưu!" kể cả khi lưu thất bại. API trả `200 OK` kèm `{ "success": false, "message": "..." }` khi có lỗi, và frontend kiểm tra `response.ok`. Sai ở đâu và bạn sẽ thay đổi gì?

## Answer
API báo lỗi bằng status code thành công, nên `response.ok`, vốn đúng với mọi status 2xx, vẫn đúng kể cả khi lưu thất bại. Frontend đã làm điều hợp lý; hợp đồng của API mới gây hiểu lầm. Tôi sẽ sửa API để trả đúng mã lỗi: `400` cho vấn đề validation, `409` cho xung đột, `500` cho lỗi bất ngờ, kèm body ProblemDetails. Khi đó kiểm tra `response.ok` của frontend hoạt động đúng, và các công cụ chung như logging, monitoring và retry vốn dựa vào status code cũng vậy.

## Key points
- `response.ok` đúng với mọi 2xx
- Hợp đồng của API là nguyên nhân gốc
- Sửa: dùng đúng mã 4xx/5xx kèm body lỗi
- Monitoring và công cụ cũng dựa vào status code

## Why it matters
Một lỗi thực tế thường gặp cho thấy vì sao status code là hợp đồng, không phải trang trí.
