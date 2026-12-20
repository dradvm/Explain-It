---
summary: Không bao giờ tin dữ liệu từ client. ASP.NET Core validate model của request bằng data annotation và tự trả về 400 cho API controller, nhưng các quy tắc nghiệp vụ cần database vẫn thuộc về service của bạn.
---

# Lesson

Mọi thứ client gửi lên, kể cả frontend của chính bạn, đều có thể bị sửa. Validation ở ranh giới API từ chối dữ liệu xấu trước khi nó tới logic nghiệp vụ.

### Data annotation

```csharp
public class CreateProductRequest
{
    [Required, StringLength(200, MinimumLength = 2)]
    public string Name { get; set; } = "";

    [Range(1000, 1_000_000_000)]
    public decimal Price { get; set; }

    [EmailAddress]
    public string? SupplierEmail { get; set; }
}
```

### Tự động trả về 400 với `[ApiController]`

```csharp
[ApiController]
[Route("api/products")]
public class ProductsController : ControllerBase
{
    [HttpPost]
    public async Task<IActionResult> Create(CreateProductRequest request)
    {
        // nếu validation thất bại, code này không bao giờ chạy: một ProblemDetails 400 được trả về
        var product = await _products.CreateAsync(request);
        return CreatedAtAction(nameof(Get), new { id = product.Id }, product);
    }
}
```

Không có `[ApiController]` (ví dụ trong MVC), bạn tự kiểm tra `ModelState.IsValid`. Minimal API cần validation tường minh (filter hoặc thư viện).

### Các loại validation

- **Hình dạng và định dạng:** bắt buộc, độ dài, khoảng giá trị, định dạng email. Dùng annotation hoặc FluentValidation.
- **Quy tắc nghiệp vụ:** "email chưa được đăng ký", "mã giảm giá chưa hết hạn", "còn hàng". Những quy tắc này cần dữ liệu và thuộc về tầng service, trả về lỗi rõ ràng như 409 Conflict hoặc 400.
- **Ràng buộc database:** unique index, khoá ngoại và `NOT NULL` là lưới an toàn cuối cùng, nhất là trước race condition.

### Over-posting

Nếu bind trực tiếp vào entity, client có thể gửi thêm trường như `"isAdmin": true` hay `"price": 0`. Hãy bind vào một DTO request chỉ chứa những trường client được phép đặt.

### Validation phía client chỉ để cải thiện UX

Validate trong React cho phản hồi tức thì, nhưng server vẫn phải validate mọi thứ, vì request có thể được gửi bằng curl hoặc một frontend đã bị sửa.

# Common mistakes

- Chỉ validate ở frontend.
- Bind body của request trực tiếp vào entity EF.
- Đặt quy tắc phụ thuộc database trong attribute hoặc controller thay vì service.
- Trả về 500 cho dữ liệu không hợp lệ thay vì 400 kèm thông báo rõ ràng.

# In practice

Một cách tổ chức điển hình: DTO request với annotation hoặc FluentValidation, tự động trả về 400 theo định dạng ProblemDetails, kiểm tra quy tắc nghiệp vụ trong service, và ràng buộc unique trong database. Validation, phân quyền và truy vấn có tham số là những lớp phòng thủ chính ở ranh giới.

# Question: mv-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Model validation trong ASP.NET Core hoạt động thế nào, và vì sao server vẫn phải validate dù frontend đã làm?

## Answer
Model của request được gắn các attribute validation như `[Required]`, `[StringLength]`, `[Range]` và `[EmailAddress]`. Trong lúc model binding, ASP.NET Core kiểm tra chúng và ghi lỗi vào `ModelState`; với `[ApiController]`, model không hợp lệ sẽ tự động trả về 400 Bad Request với body ProblemDetails liệt kê các lỗi, nên action không bao giờ chạy. Nếu không, bạn tự kiểm tra `ModelState.IsValid`. Server phải validate vì validation phía client chỉ cải thiện trải nghiệm người dùng: bất kỳ ai cũng có thể bỏ qua frontend và gửi request tuỳ ý bằng công cụ như curl hay Postman, nên API là ranh giới tin cậy.

## Key points
- Attribute trên model của request
- ModelState và tự động trả 400 với [ApiController]
- Response lỗi dạng ProblemDetails
- Validation ở frontend có thể bị vượt qua; server là ranh giới tin cậy

## Why it matters
Validate dữ liệu đầu vào là yêu cầu cơ bản về bảo mật và chất lượng của API.

# Question: mv-unique
intent: Design
format: OpenEnded
difficulty: 2
parent: mv-explain

## Prompt
Đăng ký phải từ chối email đã được dùng. Có nên viết thành attribute validation không? Việc kiểm tra nên nằm ở đâu?

## Answer
Đây là quy tắc nghiệp vụ cần database, nên không hợp với một data annotation đơn giản, vốn chỉ nên kiểm tra hình dạng dữ liệu đầu vào. Tôi kiểm tra nó trong service đăng ký: truy vấn xem đã có người dùng với email đó chưa, nếu có thì trả về lỗi rõ ràng, thường là 409 Conflict hoặc 400 kèm lỗi theo trường, trước khi tạo người dùng. Vì hai request có thể cùng vượt qua bước kiểm tra đó cùng lúc, tôi còn thêm unique index trên cột email, đã chuẩn hoá về chữ thường, và xử lý exception vi phạm ràng buộc unique như cùng lỗi "email đã được dùng". Như vậy bước kiểm tra cho thông báo thân thiện còn database đảm bảo tính đúng đắn.

## Key points
- Quy tắc nghiệp vụ cần dữ liệu: tầng service, không phải attribute
- Response lỗi rõ ràng (409 hoặc 400)
- Unique index là đảm bảo thật trước race condition
- Xử lý vi phạm ràng buộc một cách êm đẹp

## Why it matters
Cho thấy bạn hiểu các lớp validation và vấn đề đồng thời.
