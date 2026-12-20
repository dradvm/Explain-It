---
summary: Dependency injection nghĩa là một class nhận các object nó phụ thuộc thay vì tự tạo chúng. Nó giúp code dễ thay đổi và dễ test hơn.
---

# Lesson

Một class tự làm `new SmtpEmailSender()` bên trong bị gắn chết với đúng class đó. **Dependency injection (DI)** đảo ngược điều này: class khai báo nó cần gì, và một bên khác cung cấp.

### Không có và có DI

```csharp
// Tự tạo phụ thuộc: khó test hay thay đổi
public class SignupService
{
    private readonly SmtpEmailSender _email = new SmtpEmailSender("smtp.company.com");
}

// Nhận từ bên ngoài: chỉ phụ thuộc vào một hợp đồng
public class SignupService
{
    private readonly IEmailSender _email;

    public SignupService(IEmailSender email) => _email = email;

    public async Task SignUpAsync(string address)
    {
        // ... tạo tài khoản ...
        await _email.SendAsync(address, "Welcome!");
    }
}
```

**Constructor injection**, như trên, là dạng tiêu chuẩn: các phụ thuộc hiện rõ trong constructor, và object không thể tồn tại nếu thiếu chúng.

### Vì sao phải bận tâm

- **Test:** truyền một `IEmailSender` giả ghi lại tin nhắn thay vì gửi email thật.
- **Thay đổi:** đổi SMTP sang API email trên cloud bằng cách sửa một chỗ đăng ký, không phải mọi class.
- **Rõ ràng:** constructor liệt kê mọi thứ class dựa vào. Một constructor có tám tham số là cảnh báo hiển nhiên rằng class làm quá nhiều.

### Container

Trong ASP.NET Core, **DI container** dựng các object giúp bạn. Bạn đăng ký implementation nào dùng cho mỗi hợp đồng:

```csharp
builder.Services.AddScoped<IEmailSender, SmtpEmailSender>();
builder.Services.AddScoped<SignupService>();
```

Khi một controller cần `SignupService`, container tạo nó và điền vào một `IEmailSender`. DI là nguyên tắc; container chỉ là công cụ tự động hoá nó.

### DI và dependency inversion

*Nguyên lý dependency inversion* nói code cấp cao nên phụ thuộc vào abstraction, không phải chi tiết cấp thấp. DI là cách phổ biến nhất để đạt được điều đó.

# Common mistakes

- Nghĩ DI bắt buộc phải có container hay framework. Tự tay truyền phụ thuộc vào constructor cũng là DI.
- Tạo interface cho mọi class "để DI", kể cả những class chỉ bao giờ có một implementation và không cần làm giả.
- Dùng container trực tiếp bên trong class (`serviceProvider.GetService<T>()`), tức mẫu service locator, lại che giấu phụ thuộc lần nữa.

# In practice

ASP.NET Core được xây quanh DI: controller, middleware, `DbContext`, logging và configuration đều đến qua constructor. Hiểu rõ DI cũng chuẩn bị cho bạn câu hỏi phỏng vấn tiếp theo, vòng đời service (transient, scoped, singleton).

# Question: di-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Dependency injection là gì, và nó giải quyết vấn đề gì?

## Answer
Dependency injection nghĩa là một class nhận các object nó phụ thuộc, thường qua constructor, thay vì tự tạo chúng bằng `new`. Nó giải quyết sự phụ thuộc chặt: một class tự tạo phụ thuộc của mình bị gắn với các class cụ thể đó, nên bạn không thể dễ dàng thay thế chúng hay test class một cách độc lập. Với DI, class phụ thuộc vào một abstraction như `IEmailSender`, và nơi gọi hoặc DI container quyết định cung cấp implementation nào. Điều đó giúp code dễ test bằng bản giả, dễ thay đổi, và làm rõ các phụ thuộc của mỗi class.

## Key points
- Class nhận phụ thuộc thay vì tự tạo
- Thường là constructor injection
- Giải quyết phụ thuộc chặt vào class cụ thể
- Lợi ích: test, thay implementation, phụ thuộc tường minh

## Why it matters
Câu hỏi thiết kế được hỏi nhiều nhất với fresher .NET.

# Question: di-why-not-new
intent: Comparison
format: OpenEnded
difficulty: 2
parent: di-explain

## Prompt
Người phỏng vấn phản bác: "Sao không dùng `new` cho xong? Đơn giản hơn mà." Bạn trả lời thế nào?

## Answer
Với object đơn giản không có tác động ra bên ngoài, như một `List<T>` hay value object, dùng `new` là ổn và DI sẽ là thừa. DI có lợi với những phụ thuộc giao tiếp với thế giới bên ngoài hoặc có thể bị thay thế: database, email, API thanh toán, đồng hồ. Nếu một class tự tạo những thứ đó, mọi test của nó đều gửi email thật hoặc gọi database thật, và đổi nhà cung cấp nghĩa là sửa mọi class tạo ra chúng. Với DI, quyết định nằm ở một chỗ, composition root, và test có thể truyền bản giả. Nên câu trả lời thành thật là: dùng `new` cho dữ liệu và helper đơn giản, inject các service có side effect hoặc có thể có nhiều implementation.

## Key points
- Đồng ý `new` là ổn với object đơn giản
- DI có lợi với phụ thuộc bên ngoài hoặc có thể thay thế
- Test và thay đổi ở một chỗ
- Một quy tắc rõ ràng khi nào dùng cái nào

## Why it matters
Người phỏng vấn phản bác để xem bạn hiểu đánh đổi hay chỉ lặp lại mẫu thiết kế.

# Question: di-test
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Dùng `SignupService` trong bài học, mô tả bạn sẽ unit test việc đăng ký có gửi email chào mừng thế nào, mà không gửi email thật.

## Answer
Vì `SignupService` phụ thuộc vào `IEmailSender`, tôi có thể truyền một implementation giả trong test. Bản giả ghi lại những gì nó được yêu cầu gửi thay vì gửi thật. Test tạo bản giả, dựng `SignupService` với nó, gọi `SignUpAsync("lan@example.com")`, và kiểm tra bản giả đã ghi lại đúng một tin nhắn tới địa chỉ đó với nội dung chào mừng. Test này nhanh, không cần mạng hay mail server, và chỉ thất bại khi logic đăng ký sai.

```csharp
class FakeEmailSender : IEmailSender
{
    public List<(string To, string Body)> Sent { get; } = new();
    public Task SendAsync(string to, string body)
    {
        Sent.Add((to, body));
        return Task.CompletedTask;
    }
}
```

## Key points
- Dùng interface để thay bằng bản giả
- Bản giả ghi lại lời gọi thay vì gửi
- Kiểm tra những gì đã được ghi lại
- Lưu ý test nhanh và độc lập

## Why it matters
Kết nối DI với lợi ích cụ thể nhất của nó, khả năng test.
