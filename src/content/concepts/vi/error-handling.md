---
summary: Exception chưa được xử lý nên được bắt một lần ở biên ứng dụng, ghi log đầy đủ, rồi chuyển thành một response lỗi an toàn và nhất quán. ASP.NET Core làm việc này bằng middleware xử lý exception và ProblemDetails, nên controller không cần try/catch khắp nơi.
---

# Lesson

Nếu không có kế hoạch, xử lý lỗi sẽ thành `try/catch` trong từng action, mỗi chỗ trả về một kiểu khác nhau, có chỗ còn lộ stack trace cho client. Thay vào đó, hãy xử lý các exception ngoài dự kiến **một lần**, trong middleware ở đầu pipeline.

### Các thành phần có sẵn

```csharp
builder.Services.AddProblemDetails();                 // body lỗi chuẩn
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

var app = builder.Build();
app.UseExceptionHandler();                            // đặt đầu tiên để bao trùm mọi thứ
app.UseStatusCodePages();                             // có body cho cả 404/405 trống
```

```csharp
public sealed class GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger,
                                           IProblemDetailsService problems) : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(HttpContext ctx, Exception ex, CancellationToken ct)
    {
        var (status, title) = ex switch
        {
            NotFoundException   => (StatusCodes.Status404NotFound, "Resource not found"),
            ConflictException   => (StatusCodes.Status409Conflict, "Conflict"),
            _                   => (StatusCodes.Status500InternalServerError, "An unexpected error occurred")
        };
        if (status == 500) logger.LogError(ex, "Unhandled exception for {Path}", ctx.Request.Path);

        ctx.Response.StatusCode = status;
        return await problems.TryWriteAsync(new() { HttpContext = ctx, ProblemDetails = { Status = status, Title = title } });
    }
}
```

### ProblemDetails

RFC 9457 định nghĩa một body lỗi JSON chuẩn: `type`, `title`, `status`, `detail`, `instance`, cùng các trường mở rộng như `errors` của validation hay `traceId`. Client có thể xử lý mọi lỗi theo cùng một cách.

### Cái gì gửi cho client, cái gì ghi vào log

- **Log:** toàn bộ exception, stack trace, đường dẫn request, người dùng và một correlation/trace ID.
- **Client:** mã trạng thái, một thông báo an toàn và trace ID để bộ phận hỗ trợ tìm log. Ở Production tuyệt đối không gửi stack trace, câu SQL hay thông tin kết nối.
- **Developer exception page** hiển thị chi tiết đầy đủ chỉ dành cho Development.

### Lỗi dự kiến và lỗi ngoài dự kiến

Không phải mọi thứ đều nên là exception. "Không tìm thấy sản phẩm" hay "email đã được dùng" là kết quả dự kiến; nhiều team trả về trực tiếp (`NotFound()`, `Conflict()`) hoặc dùng kiểu `Result`, và chỉ dùng exception cho những lỗi thực sự bất thường. Dù chọn cách nào, global handler vẫn là lưới an toàn cho mọi thứ bạn không lường trước.

# Common mistakes

- try/catch trong từng action, response không nhất quán.
- Trả `ex.Message` hoặc stack trace cho client ở Production.
- Bắt exception rồi trả 200 kèm cờ lỗi.
- Đăng ký exception handler muộn trong pipeline, nên nó không bao được các middleware phía trước.
- Nuốt exception mà không ghi log.

# In practice

Một API điển hình có một global handler: ánh xạ các loại exception đã biết sang mã 4xx, ghi log và trả 500 cho phần còn lại, và dùng ProblemDetails ở mọi nơi, kể cả lỗi validation từ `[ApiController]`. Trace ID trong response chính là thứ bạn hỏi người dùng khi họ báo lỗi.

# Question: err-global
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Mỗi controller trong API của bạn có try/catch riêng, trả về các định dạng lỗi khác nhau, và có chỗ trả về `ex.ToString()`. Bạn sẽ thiết kế lại phần xử lý lỗi thế nào?

## Answer
Tôi sẽ bỏ try/catch cho lỗi ngoài dự kiến trong từng action và xử lý chúng một lần trong middleware xử lý exception đặt đầu pipeline, dùng `UseExceptionHandler` với một `IExceptionHandler`. Nó sẽ ghi log toàn bộ exception kèm đường dẫn request và trace ID, rồi trả về response ProblemDetails nhất quán: 500 với thông báo chung cho lỗi không xác định, và mã cụ thể như 404 hay 409 cho các loại exception đã biết, hoặc tốt hơn là trả các kết quả dự kiến đó trực tiếp từ action. Stack trace và message của exception sẽ không bao giờ gửi cho client ngoài Development; response chứa trace ID để tìm log. Lỗi validation vốn đã dùng ProblemDetails qua `[ApiController]`, nên mọi lỗi có cùng một định dạng.

## Key points
- Xử lý exception ngoài dự kiến một lần trong middleware, sớm trong pipeline
- Ghi log đầy đủ kèm trace ID
- Response ProblemDetails nhất quán
- Không bao giờ lộ stack trace cho client
- Kết quả dự kiến trả về như 4xx bình thường

## Why it matters
Thiết kế xử lý lỗi là câu hỏi hơi nâng cao nhưng fresher có thể trả lời tốt với mẫu này.

# Question: err-leak
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
Ở Production, một API trả về response 500 có body chứa toàn bộ exception, bao gồm câu SQL và tên server. Vấn đề chính là gì?

## Choices
- [ ] Mã trạng thái phải là 400 :: Lỗi phía server thì 5xx là đúng; vấn đề nằm ở body.
- [x] Nó làm lộ thông tin nội bộ có ích cho kẻ tấn công; hãy ghi log phía server và trả về ProblemDetails chung kèm trace ID :: Đúng. Chi tiết thuộc về log, không thuộc về response.
- [ ] Không sao, lỗi chi tiết giúp người dùng :: Người dùng không làm gì được với stack trace, nhưng kẻ tấn công thì có.

## Answer
Để lộ chi tiết exception là để lộ cách triển khai, câu truy vấn và hạ tầng cho bất kỳ ai, đây là rủi ro rò rỉ thông tin. Giữ chi tiết trong log và trả về lỗi chung, an toàn kèm trace ID.

## Key points
- Rò rỉ thông tin
- Chi tiết vào log, thông báo chung cho client

## Why it matters
Một yêu cầu bảo mật cơ bản với mọi API.
