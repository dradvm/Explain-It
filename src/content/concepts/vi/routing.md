---
summary: Routing ghép URL và HTTP method của request đến với một endpoint. Attribute route, tham số route và constraint quyết định action nào chạy; hai route cùng khớp một request sẽ gây lỗi mơ hồ (ambiguous).
---

# Lesson

Khi một request đến, middleware **routing** xem đường dẫn và method của nó, chọn **endpoint** phù hợp (một action của controller, một handler của minimal API, một Razor page), rồi middleware phía sau sẽ thực thi endpoint đó.

### Attribute routing trong controller

```csharp
[ApiController]
[Route("api/products")]                    // tiền tố cho mọi action
public class ProductsController : ControllerBase
{
    [HttpGet]                              // GET /api/products
    public IActionResult List([FromQuery] int page = 1) => Ok();

    [HttpGet("{id:int}")]                  // GET /api/products/42
    public IActionResult Get(int id) => Ok();

    [HttpGet("{slug}")]                    // GET /api/products/blue-shirt
    public IActionResult GetBySlug(string slug) => Ok();

    [HttpPost]                             // POST /api/products
    public IActionResult Create(CreateProductRequest r) => Ok();

    [HttpDelete("{id:int}")]               // DELETE /api/products/42
    public IActionResult Delete(int id) => NoContent();
}
```

`[Route("api/[controller]")]` dùng tên class bỏ chữ "Controller", nhưng khi đổi tên class thì URL công khai cũng đổi theo, nên nhiều team viết đường dẫn tường minh.

### Tham số route và constraint

- `{id}` bắt một segment và bind vào tham số cùng tên.
- **Constraint** như `{id:int}`, `{id:guid}`, `{code:length(6)}` hay `{name:alpha}` giới hạn những gì được khớp. Ở trên, `/api/products/42` vào `Get` còn `/api/products/blue-shirt` vào `GetBySlug`. Nếu không có `:int`, cả hai route đều khớp `42` và ứng dụng ném **AmbiguousMatchException**.
- `{page?}` làm segment trở thành tuỳ chọn; `{page=1}` gán giá trị mặc định.
- `{*path}` là catch-all, bắt toàn bộ phần còn lại của URL.

Constraint dùng cho **routing**, không phải validation: nếu `{id:int}` nhận `abc` thì kết quả là 404, chứ không phải 400 kèm thông báo rõ ràng.

### Minimal API

```csharp
var products = app.MapGroup("/api/products");
products.MapGet("/", (int page = 1) => ...);
products.MapGet("/{id:int}", (int id) => ...);
```

### Conventional routing

Ứng dụng MVC trả về view thường dùng một mẫu chung cho tất cả: `app.MapControllerRoute("default", "{controller=Home}/{action=Index}/{id?}")`. API thường ưu tiên attribute routing vì mọi URL đều được viết rõ ràng.

### Sinh URL

`CreatedAtAction(nameof(Get), new { id = product.Id }, product)` và `LinkGenerator` tạo URL dựa trên route, nên link vẫn đúng khi route thay đổi.

# Common mistakes

- Hai action cùng khớp một URL và method, gây lỗi ambiguous.
- Dựa vào route constraint để validate dữ liệu đầu vào.
- Dùng động từ trong route như `/api/getProducts` thay vì dùng HTTP method.
- Dùng token `[controller]` rồi đổi tên class, khiến URL công khai thay đổi mà không ai để ý.

# In practice

Phần lớn lỗi ở đây là 404 (sai tiền tố, thiếu attribute method, constraint không khớp) hoặc 405 Method Not Allowed (đúng URL, sai method). Swagger UI liệt kê mọi route mà ứng dụng thực sự đã đăng ký, đó là cách kiểm tra nhanh nhất.

# Question: route-match
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
Một controller có `[Route("api/orders")]`, một action với `[HttpGet("{id}")]` nhận `int id`, và một action khác với `[HttpGet("{status}")]` nhận `string status`. Điều gì xảy ra với `GET /api/orders/5`?

## Choices
- [ ] Gọi action `int id` vì 5 là số :: Không có constraint thì cả hai template đều khớp mọi segment.
- [x] Ném lỗi ambiguous match vì cả hai route đều khớp cùng một URL :: Thêm `{id:int}` hoặc dùng đường dẫn riêng như `status/{status}` sẽ khắc phục.
- [ ] Trả về 405 Method Not Allowed :: Method là GET, cả hai action đều cho phép.

## Answer
Cả hai template đều là một segment không có constraint, nên đều khớp `/api/orders/5` và routing không chọn được, ném `AmbiguousMatchException`. Thêm `{id:int}`, hoặc tốt hơn là cho action thứ hai một đường dẫn riêng như `[HttpGet("status/{status}")]`, hay dùng query string `?status=paid`.

## Key points
- Tham số không có constraint khớp mọi segment
- Hai route cùng khớp gây lỗi ambiguous
- Sửa bằng constraint hoặc đường dẫn riêng

## Why it matters
Một lỗi thật mà bạn sẽ gặp khi thêm endpoint.

# Question: route-design
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Hãy viết attribute route cho một controller cho phép client lấy danh sách đơn hàng của một khách hàng, lấy một đơn hàng, và huỷ một đơn hàng.

## Answer
```csharp
[ApiController]
[Route("api")]
public class OrdersController : ControllerBase
{
    [HttpGet("customers/{customerId:int}/orders")]
    public IActionResult ListForCustomer(int customerId, [FromQuery] int page = 1) => Ok();

    [HttpGet("orders/{id:int}")]
    public IActionResult Get(int id) => Ok();

    [HttpPost("orders/{id:int}/cancellation")]
    public IActionResult Cancel(int id) => NoContent();
}
```

Resource là danh từ, HTTP method nói điều gì xảy ra, constraint `:int` giúp route không bị mơ hồ, và việc huỷ được mô hình hoá thành tạo một "cancellation" thay vì dùng động từ như `/cancelOrder`. Phân trang là query parameter. Mỗi action vẫn phải kiểm tra người gọi có quyền truy cập khách hàng hoặc đơn hàng đó.

## Key points
- Route lồng nhau cho đơn hàng của một khách hàng
- Constraint cho ID
- Route dạng danh từ cho hành động huỷ
- Phân trang bằng query parameter

## Why it matters
Cho thấy bạn biến nguyên tắc thiết kế API thành route chạy được.
