---
summary: API trong ASP.NET Core có thể viết bằng class controller hoặc bằng minimal API, tức các lambda được map thẳng vào route. Cả hai chạy trên cùng routing, DI và middleware; chúng khác nhau ở cấu trúc, các quy ước có sẵn và cách mở rộng khi lớn lên.
---

# Lesson

Cùng một endpoint, hai cách viết.

### Controller

```csharp
[ApiController]
[Route("api/products")]
public class ProductsController(IProductService products) : ControllerBase
{
    [HttpGet("{id:int}")]
    public async Task<ActionResult<ProductDto>> Get(int id)
    {
        var p = await products.GetAsync(id);
        return p is null ? NotFound() : Ok(p);
    }
}
// Program.cs
builder.Services.AddControllers();
app.MapControllers();
```

### Minimal API

```csharp
var group = app.MapGroup("/api/products").RequireAuthorization();

group.MapGet("/{id:int}", async Task<Results<Ok<ProductDto>, NotFound>> (int id, IProductService products) =>
{
    var p = await products.GetAsync(id);
    return p is null ? TypedResults.NotFound() : TypedResults.Ok(p);
});
```

Service được inject thẳng vào tham số của handler.

### So sánh

| | Controller | Minimal API |
|---|---|---|
| Cấu trúc | Class gom các action liên quan | Lambda hoặc static method, gom nhóm bằng `MapGroup` |
| Tự trả 400 khi model không hợp lệ | Có, với `[ApiController]` | Không: phải thêm validation (có sẵn từ .NET 10, hoặc dùng filter/thư viện) |
| Logic dùng chung | Action filter | Endpoint filter |
| Chi phí khởi động | Nhiều hơn một chút | Gọn hơn, thân thiện với Native AOT |
| Mức độ phổ biến | Rất phổ biến trong codebase hiện có | Phổ biến ở service mới và nhỏ |

Cả hai dùng chung **routing, model binding, DI, xác thực, phân quyền và middleware**. Không cái nào là "cách cũ": Microsoft hỗ trợ cả hai.

### Giữ minimal API gọn gàng

Một `Program.cs` có năm mươi lambda sẽ không đọc nổi. Hãy đặt endpoint của mỗi tính năng vào một extension method:

```csharp
public static class ProductEndpoints
{
    public static RouteGroupBuilder MapProducts(this IEndpointRouteBuilder app)
    {
        var g = app.MapGroup("/api/products");
        g.MapGet("/{id:int}", GetProduct);
        g.MapPost("/", CreateProduct);
        return g;
    }
    static async Task<IResult> GetProduct(int id, IProductService s) => /* ... */ Results.Ok();
    static async Task<IResult> CreateProduct(CreateProductRequest r, IProductService s) => /* ... */ Results.Ok();
}
```

### Lựa chọn

Hãy theo phong cách sẵn có của codebase. Với project mới, controller hợp với API lớn và team đã quen; minimal API hợp với service nhỏ, microservice và team muốn bớt thủ tục. Dù chọn cách nào, logic nghiệp vụ nên nằm trong service, nên việc chuyển đổi sau này chủ yếu là di chuyển phần code endpoint mỏng.

# Common mistakes

- Tưởng minimal API tự validate request model như `[ApiController]`.
- Viết mọi endpoint inline trong `Program.cs`.
- Đặt logic nghiệp vụ trực tiếp trong lambda hoặc action.
- Gọi một trong hai cách là "đã lỗi thời".

# In practice

Bạn sẽ gặp controller trong phần lớn code .NET doanh nghiệp hiện có, và minimal API ở các service mới hơn. Đọc và viết được cả hai, giải thích được đánh đổi, là điều người phỏng vấn muốn thấy.

# Question: cma-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
API dùng controller và minimal API trong ASP.NET Core khác nhau thế nào? Khi nào bạn chọn mỗi loại?

## Answer
API dùng controller gom các action trong class kế thừa `ControllerBase`, với attribute routing, action filter và các quy ước của `[ApiController]` như tự trả 400 khi model không hợp lệ. Minimal API map route thẳng vào lambda hoặc method bằng `MapGet`, `MapPost`, `MapGroup`, inject service qua tham số handler, dùng endpoint filter cho logic dùng chung, và có chi phí thấp hơn, cũng có lợi cho Native AOT. Cả hai dùng chung routing, model binding, DI, middleware, xác thực và phân quyền. Tôi sẽ theo codebase hiện có; với project mới, controller hợp với API lớn và team đã quen, còn minimal API hợp với service nhỏ cần ít thủ tục. Trong cả hai trường hợp, endpoint nên mỏng và gọi service.

## Key points
- Class và attribute so với lambda được map
- Quy ước của `[ApiController]` so với validation tường minh
- Action filter so với endpoint filter
- Cùng routing, DI và middleware bên dưới
- Lựa chọn tuỳ quy mô, team và code hiện có

## Why it matters
Một chủ đề .NET thời sự; cho thấy bạn theo kịp nền tảng.

# Question: cma-validation
intent: Debugging
format: SingleChoice
difficulty: 2
parent: cma-compare

## Prompt
Một team chuyển một endpoint từ controller có `[ApiController]` sang minimal API. Trước đây request thiếu trường `[Required]` nhận 400; giờ chúng đi thẳng vào handler và gây lỗi database. Vì sao?

## Choices
- [x] Minimal API (trước khi .NET 10 có validation tích hợp) không tự chạy validation theo data annotation; phải thêm một cách tường minh :: Đúng. Trước đó `[ApiController]` đã làm việc này giúp họ.
- [ ] Data annotation không hoạt động với record :: Chúng vẫn hoạt động; vấn đề là không có gì kiểm tra chúng.
- [ ] Minimal API không bind được body JSON :: Minimal API bind body JSON bình thường.

## Answer
`[ApiController]` tự validate model và trả 400. Trước .NET 10, minimal API mặc định không làm vậy; bạn phải thêm endpoint filter, thư viện validation, hoặc bật validation tích hợp ở phiên bản mới. Quy tắc nghiệp vụ vẫn thuộc về service.

## Key points
- `[ApiController]` cung cấp validation tự động
- Minimal API cần validation tường minh

## Why it matters
Một cái bẫy thật khi chuyển đổi.
