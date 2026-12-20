---
summary: Model binding điền giá trị cho tham số của action từ request: từ route, query string, header, form hoặc body JSON. Biết mỗi giá trị đến từ đâu, và chỉ một tham số được đọc body, sẽ tránh được phần lớn lỗi "tham số của tôi bị null".
---

# Lesson

Bạn viết `public IActionResult Get(int id, int page)`, và ASP.NET Core tự cung cấp giá trị. Đó là **model binding**.

### Các nguồn dữ liệu

| Attribute | Đọc từ | Ví dụ |
|---|---|---|
| `[FromRoute]` | Segment trong URL | `/api/orders/42` → `id = 42` |
| `[FromQuery]` | Query string | `?page=2&status=paid` |
| `[FromBody]` | Body của request (JSON) | một object `CreateOrderRequest` |
| `[FromHeader]` | Một header | `[FromHeader(Name = "X-Request-Id")]` |
| `[FromForm]` | Trường form hoặc file upload | `IFormFile file` |
| `[FromServices]` | DI container | một service, không phải dữ liệu request |

### Suy luận tự động với `[ApiController]`

Thường bạn không cần viết các attribute này:

- Kiểu đơn giản (`int`, `string`, `Guid`, `DateTime`) có trong route template thì lấy từ route; nếu không thì lấy từ query string.
- Kiểu phức tạp (class, record) lấy từ **body**.
- `IFormFile` lấy từ form; service đã đăng ký có thể được inject.

```csharp
[HttpPut("{id:int}")]
public async Task<IActionResult> Update(int id, UpdateProductRequest request, [FromQuery] bool notify = false)
// id: route   request: body JSON   notify: query string
```

### Chỉ có một body

Body là một stream chỉ đọc được một lần, nên chỉ **một** tham số được là `[FromBody]`. Muốn nhận nhiều giá trị trong body, hãy gói chúng vào một class request.

### Bind query phức tạp

```csharp
public record ProductFilter(string? Search, decimal? MinPrice, int Page = 1, int PageSize = 20);

[HttpGet]
public IActionResult List([FromQuery] ProductFilter filter) => Ok();
// /api/products?search=shirt&minPrice=100000&page=2
```

### Khi binding thất bại

- Body JSON không parse được, hoặc sai kiểu (`"abc"` cho một `int`), tạo ra lỗi model state; với `[ApiController]` đó là **400** tự động kèm danh sách lỗi.
- Giá trị tuỳ chọn bị thiếu chỉ nhận giá trị mặc định (`0`, `null`), vì vậy filter kiểu `int` không nullable có thể âm thầm thành 0. Dùng kiểu nullable (`int?`) khi việc "không truyền" có ý nghĩa.
- Tên thuộc tính JSON mặc định so khớp không phân biệt hoa thường; thuộc tính viết sai chính tả bị bỏ qua chứ không báo lỗi.

### Bind vào DTO

Bind body request vào DTO request chỉ chứa những gì client được phép đặt, không bao giờ bind vào entity EF, để chống **over-posting** (client tự thêm `"isAdmin": true`).

# Common mistakes

- Hai tham số kiểu phức tạp cùng chờ đọc body.
- Gửi JSON với `Content-Type: text/plain` hoặc gửi form data khi server chờ JSON, nhận về 415 Unsupported Media Type.
- Bind thẳng vào entity và để lọt over-posting.
- Dùng kiểu giá trị không nullable cho filter tuỳ chọn, nhận được 0 thay vì "không lọc".

# In practice

Khi một tham số bị null hoặc 0 bất ngờ, hãy kiểm tra ba thứ: giá trị đang được gửi ở đâu (route, query hay body), header `Content-Type`, và tên thuộc tính có khớp không. Tab Network của trình duyệt hoặc Swagger cho thấy chính xác những gì đã được gửi.

# Question: mb-sources
intent: CodeAnalysis
format: OpenEnded
difficulty: 1

## Prompt
Với `[HttpPost("customers/{customerId:int}/orders")] public IActionResult Create(int customerId, CreateOrderRequest request, bool sendEmail)` trong một `[ApiController]`, mỗi tham số đến từ đâu? Cho ví dụ một request.

## Answer
`customerId` có trong route template nên được bind từ segment của URL. `request` là kiểu phức tạp nên với `[ApiController]` nó được bind từ body JSON. `sendEmail` là kiểu đơn giản không có trong route nên bind từ query string, mặc định là false nếu không có. Ví dụ request: `POST /customers/7/orders?sendEmail=true` với `Content-Type: application/json` và body như `{"items":[{"productId":3,"quantity":2}]}`.

## Key points
- Tham số route lấy từ URL
- Kiểu phức tạp lấy từ body JSON
- Kiểu đơn giản lấy từ query string
- Ví dụ đúng kèm Content-Type

## Why it matters
Kiến thức hằng ngày khi xây và gỡ lỗi endpoint.

# Question: mb-two-bodies
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một action được khai báo là `Transfer(Account from, Account to)` và client gửi `{"from": {...}, "to": {...}}`. Nó bị lỗi. Vì sao?

## Choices
- [ ] Record không bind được từ JSON :: Bind được; vấn đề là số lượng tham số đọc body.
- [x] Cả hai tham số phức tạp đều được suy ra là `[FromBody]`, nhưng body chỉ bind được vào một tham số :: Hãy gói chúng vào một `TransferRequest(Account From, Account To)`.
- [ ] Tên thuộc tính JSON phân biệt hoa thường :: Mặc định là không phân biệt.

## Answer
Body của request chỉ được đọc một lần và bind vào một tham số duy nhất. Với hai tham số phức tạp, cả hai đều cần body, điều này không được phép. Hãy dùng một kiểu request chứa cả hai tài khoản.

## Key points
- Chỉ một tham số `[FromBody]`
- Gói nhiều giá trị vào một DTO

## Why it matters
Một lỗi hay gặp khi thiết kế chữ ký endpoint.
