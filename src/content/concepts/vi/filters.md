---
summary: Filter chạy bao quanh action của controller, bên trong MVC, và biết action được chọn, tham số và kết quả của nó. Middleware chạy cho mọi request và không biết gì về action. Dùng middleware cho việc chung toàn ứng dụng, dùng filter cho việc riêng của từng action.
---

# Lesson

Cả middleware và filter đều cho phép chạy code trước và sau khi xử lý request. Khác biệt nằm ở chỗ chúng chạy **ở đâu** và **biết những gì**.

```text
Request → [Middleware: xử lý exception → HTTPS → auth → routing ...]
            → Endpoint (MVC)
                → [Filter: authorization → resource → action → (action chạy) → result]
```

### Các loại filter, theo thứ tự

1. **Authorization filter**: chạy đầu tiên; `[Authorize]` được cài đặt như một filter loại này.
2. **Resource filter**: bao gần như mọi thứ; hữu ích cho cache hoặc dừng sớm.
3. **Action filter**: chạy ngay trước và sau action; đọc và thay đổi được tham số và kết quả.
4. **Exception filter**: xử lý exception do action ném ra (chỉ trong MVC).
5. **Result filter**: chạy quanh bước thực thi kết quả, ví dụ định dạng response.

### Một action filter

```csharp
public sealed class RequireIdempotencyKeyFilter : IActionFilter
{
    public void OnActionExecuting(ActionExecutingContext context)
    {
        if (!context.HttpContext.Request.Headers.ContainsKey("Idempotency-Key"))
            context.Result = new BadRequestObjectResult("Idempotency-Key header is required.");
        // gán Result sẽ dừng sớm: action không chạy
    }
    public void OnActionExecuted(ActionExecutedContext context) { }
}

[HttpPost, ServiceFilter(typeof(RequireIdempotencyKeyFilter))]
public IActionResult Pay(PaymentRequest r) => Ok();
```

Filter có thể áp cho một action, một controller hoặc toàn cục (`AddControllers(o => o.Filters.Add<...>())`), và `ServiceFilter`/`TypeFilter` cho phép filter dùng DI.

Minimal API có **endpoint filter** (`AddEndpointFilter`) với cùng ý tưởng.

### Middleware hay filter?

| Việc cần làm | Chọn | Lý do |
|---|---|---|
| Xử lý exception toàn cục, log request, CORS, nén | Middleware | Áp dụng cho mọi request, kể cả file tĩnh và 404 |
| Xác thực | Middleware | Phải biết danh tính trước khi ra quyết định routing |
| Quy tắc theo từng action (bắt buộc một header, kiểm tra một tham số cụ thể, audit một số action) | Filter | Cần ngữ cảnh action, áp dụng có chọn lọc |
| Thay đổi kết quả của action | Filter | Truy cập được `IActionResult` |

# Common mistakes

- Viết các việc toàn cục bằng filter, nên bỏ sót những request không bao giờ đến MVC (file tĩnh, route không khớp).
- Chỉ dựa vào exception filter để xử lý lỗi, bỏ sót lỗi phát sinh trong middleware.
- Làm việc nặng hoặc gọi blocking trong filter.
- Quên rằng gán `context.Result` trong filter chạy trước sẽ khiến action không chạy.

# In practice

Bạn sẽ chủ yếu dùng filter có sẵn như `[Authorize]`, `[AllowAnonymous]` và `[ResponseCache]`. Filter tự viết xuất hiện cho audit, kiểm tra idempotency hoặc validation theo endpoint. Người phỏng vấn hay hỏi "middleware và filter" để xem bạn có hiểu pipeline không.

# Question: flt-vs-mw
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Middleware và filter trong ASP.NET Core khác nhau thế nào? Cho ví dụ khi nào bạn dùng mỗi loại.

## Answer
Middleware là một phần của pipeline chính và chạy cho mọi request, trong nhiều trường hợp còn trước khi routing chọn endpoint; nó chỉ thấy `HttpContext`. Filter chạy bên trong pipeline của MVC (hoặc endpoint của minimal API), chỉ với những request đến được action, và biết action được chọn, tham số và kết quả của nó, đồng thời có thể áp cho từng action hay controller cụ thể. Tôi dùng middleware cho việc chung như xử lý exception, log request, CORS và xác thực. Tôi dùng filter cho việc riêng của action, ví dụ bắt buộc header `Idempotency-Key` ở các endpoint thanh toán, hoặc audit một số action quản trị, khi cần ngữ cảnh action và muốn áp dụng có chọn lọc.

## Key points
- Middleware: mọi request, chỉ có HttpContext
- Filter: bên trong MVC, có ngữ cảnh action, áp dụng có chọn lọc
- Ví dụ cho middleware
- Ví dụ cho filter

## Why it matters
Câu hỏi ASP.NET Core được ưa chuộng để kiểm tra hiểu biết về pipeline.

# Question: flt-shortcircuit
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: flt-vs-mw

## Prompt
Trong `OnActionExecuting` của một action filter, code gán `context.Result = new BadRequestObjectResult("...")`. Điều gì xảy ra tiếp theo?

## Choices
- [ ] Action vẫn chạy, rồi 400 thay thế kết quả của nó :: Gán kết quả trước khi thực thi sẽ ngăn action chạy.
- [x] Action bị bỏ qua và response 400 được trả về (short-circuit) :: Đúng.
- [ ] Ném exception vì không được gán kết quả trong filter :: Gán `Result` chính là cách được hỗ trợ để dừng sớm.

## Answer
Gán `context.Result` trong filter chạy trước action sẽ dừng sớm pipeline: action không được thực thi và kết quả đã gán được trả về client.

## Key points
- Gán Result sẽ dừng sớm
- Action không chạy

## Why it matters
Cho thấy bạn biết filter điều khiển luồng xử lý thế nào.
