---
summary: Mọi request ASP.NET Core đi qua một chuỗi middleware có thứ tự. Mỗi middleware có thể làm việc trước và sau middleware kế tiếp, hoặc dừng request lại. Thứ tự quyết định hành vi.
---

# Lesson

Khi một request đến ứng dụng ASP.NET Core, nó chảy qua một **pipeline**: danh sách có thứ tự các thành phần gọi là **middleware**. Mỗi middleware có thể:

1. Làm gì đó với request.
2. Gọi middleware kế tiếp, hoặc không, khi đó pipeline bị **ngắt sớm (short-circuit)**.
3. Làm gì đó với response trên đường quay về.

```text
request  →  ExceptionHandler → HTTPS redirect → Static files → Routing → Auth → Endpoint
response ←                     (mỗi middleware thấy response trên đường quay về)
```

### Tự viết một middleware

```csharp
app.Use(async (context, next) =>
{
    var started = Stopwatch.GetTimestamp();
    await next(context);                       // chạy phần còn lại của pipeline
    var ms = Stopwatch.GetElapsedTime(started).TotalMilliseconds;
    logger.LogInformation("{Path} took {Ms} ms", context.Request.Path, ms);
});
```

Mọi thứ trước `await next(context)` chạy trên đường vào; mọi thứ sau đó chạy trên đường ra.

### Thứ tự quan trọng

Middleware chạy theo thứ tự bạn đăng ký trong `Program.cs`:

```csharp
app.UseExceptionHandler("/error"); // đầu tiên, để bắt exception từ mọi thứ phía sau
app.UseHttpsRedirection();
app.UseStaticFiles();              // phục vụ file và ngắt sớm; không cần xác thực
app.UseRouting();
app.UseAuthentication();           // bạn là ai?
app.UseAuthorization();            // bạn có được phép không? cần xác thực trước
app.MapControllers();
```

- Exception handler phải đứng đầu, nếu không nó không bắt được lỗi từ các middleware sau.
- Authentication phải đứng trước authorization: không thể kiểm tra quyền khi chưa biết người dùng.
- Static files đứng trước auth nghĩa là tài nguyên công khai được phục vụ mà không kiểm tra đăng nhập.

### Middleware và filter

Middleware thấy mọi request và không biết gì về controller. **Filter** chạy bên trong MVC, quanh các action cụ thể, và thấy được những thứ như kết quả model binding. Dùng middleware cho các mối quan tâm HTTP xuyên suốt (logging, xử lý lỗi, header), filter cho hành vi riêng của controller.

# Common mistakes

- Đăng ký `UseAuthorization` trước `UseAuthentication`.
- Đặt exception handler ở phía sau, nên lỗi xảy ra sớm không được bắt.
- Ghi vào response sau khi gọi `next` khi response đã bắt đầu được gửi.
- Làm việc riêng của controller trong middleware trong khi dùng filter đơn giản hơn.

# In practice

Phần lớn ứng dụng dùng middleware có sẵn và thêm một hai cái của riêng mình, như log request hay header correlation ID. Khi thứ gì đó "không chạy", như auth bị bỏ qua hay CORS thất bại, thứ tự trong `Program.cs` là điều đầu tiên cần kiểm tra.

# Question: mw-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Middleware trong ASP.NET Core là gì, và vì sao thứ tự đăng ký lại quan trọng?

## Answer
Middleware là các thành phần tạo nên pipeline xử lý request. Mỗi middleware nhận HTTP context, có thể làm việc trước khi gọi middleware kế tiếp, làm việc sau khi phần còn lại của pipeline trả về, hoặc ngắt sớm bằng cách không gọi middleware kế tiếp, như static files middleware làm khi phục vụ một file. Thứ tự quan trọng vì pipeline chạy đúng theo thứ tự đăng ký. Exception handler phải đứng sớm để bắt exception từ mọi thứ phía sau, và authentication phải đứng trước authorization, vì authorization cần biết người dùng là ai. Sai thứ tự gây ra vấn đề như truy cập không được xác thực hoặc lỗi không được xử lý.

## Key points
- Chuỗi thành phần có thứ tự quanh mỗi request
- Trước/sau `next`, hoặc ngắt sớm
- Chạy theo thứ tự đăng ký
- Ví dụ cụ thể: exception handler đầu tiên, authentication trước authorization

## Why it matters
Pipeline là xương sống của ASP.NET Core; câu hỏi này mở ra nhiều câu hỏi tiếp theo.

# Question: mw-order-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Với một request, console in ra gì?

```csharp
app.Use(async (ctx, next) => { Console.Write("A"); await next(ctx); Console.Write("a"); });
app.Use(async (ctx, next) => { Console.Write("B"); await next(ctx); Console.Write("b"); });
app.Run(async ctx => { Console.Write("X"); await ctx.Response.WriteAsync("done"); });
```

## Choices
- [ ] `ABXab` :: Trên đường quay về, middleware bên trong kết thúc trước.
- [x] `ABXba` :: Theo thứ tự trên đường vào (A, B), endpoint (X), rồi ngược lại trên đường ra (b, a).
- [ ] `ABX` :: Code sau `await next` vẫn chạy khi response quay về.

## Answer
`ABXba`. Request chảy theo thứ tự đăng ký, A rồi B, `Run` xử lý request và in X, rồi quyền điều khiển quay ngược lên chuỗi: code sau `next` của B in b, rồi của A in a.

## Key points
- Theo thứ tự trên đường vào
- Ngược thứ tự trên đường ra

## Why it matters
Chứng minh bạn hiểu cấu trúc lồng nhau của pipeline, không chỉ là một danh sách.

# Question: mw-auth-bug
intent: Debugging
format: OpenEnded
difficulty: 3
parent: mw-explain

## Prompt
Các endpoint đánh dấu `[Authorize]` trả về 401 kể cả với người dùng có cookie đăng nhập hợp lệ. `Program.cs` chứa, theo thứ tự: `UseRouting()`, `UseAuthorization()`, `UseAuthentication()`, `MapControllers()`. Sai ở đâu?

## Answer
Authorization chạy trước authentication. Khi middleware authorization kiểm tra yêu cầu `[Authorize]`, authentication chưa đọc cookie, nên người dùng vẫn là ẩn danh và request bị từ chối với 401. Đổi chỗ hai dòng, `UseAuthentication()` rồi `UseAuthorization()`, cả hai sau `UseRouting()` và trước khi map endpoint, sẽ sửa được.

## Key points
- Authorization chạy trước khi người dùng được nhận diện
- Nên mọi người dùng đều trông như ẩn danh
- Sửa: authentication trước authorization

## Why it matters
Một lỗi cấu hình thật cho thấy hiểu biết thực tế về thứ tự pipeline.
