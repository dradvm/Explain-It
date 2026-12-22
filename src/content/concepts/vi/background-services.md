---
summary: Những việc không nên bắt người dùng chờ, như gửi email hay xử lý file upload, được chạy trong một hosted BackgroundService. Nó là singleton, nên phải tạo DI scope để dùng service scoped như DbContext, và phải xử lý cancellation cùng lỗi.
---

# Lesson

Có những việc không nên làm ngay trong HTTP request: gửi email chào mừng, resize ảnh vừa upload, dọn giỏ hàng hết hạn mỗi đêm. ASP.NET Core có thể chạy các việc đó trong cùng process bằng **hosted service**.

### BackgroundService

```csharp
public sealed class ExpiredCartCleaner(IServiceScopeFactory scopes, ILogger<ExpiredCartCleaner> logger)
    : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stoppingToken)
    {
        using var timer = new PeriodicTimer(TimeSpan.FromHours(1));
        while (await timer.WaitForNextTickAsync(stoppingToken))
        {
            try
            {
                using var scope = scopes.CreateScope();                 // scope mới cho mỗi lần chạy
                var db = scope.ServiceProvider.GetRequiredService<ShopDbContext>();
                var cutoff = DateTime.UtcNow.AddDays(-7);
                var removed = await db.Carts.Where(c => c.UpdatedAt < cutoff).ExecuteDeleteAsync(stoppingToken);
                logger.LogInformation("Removed {Count} expired carts", removed);
            }
            catch (Exception ex) when (ex is not OperationCanceledException)
            {
                logger.LogError(ex, "Cart cleanup failed");             // giữ vòng lặp tiếp tục chạy
            }
        }
    }
}

builder.Services.AddHostedService<ExpiredCartCleaner>();
```

### Quy tắc quan trọng

- **Hosted service là singleton.** Không bao giờ inject `DbContext` hay service scoped trực tiếp; hãy inject `IServiceScopeFactory` và tạo scope cho mỗi đơn vị công việc.
- **Tôn trọng** `stoppingToken`. Khi ứng dụng tắt, token bị huỷ; truyền nó vào mọi lời gọi async để việc tắt diễn ra nhanh và sạch.
- **Bắt exception.** Một exception không được xử lý trong `ExecuteAsync` sẽ dừng service và, mặc định từ .NET 6, **dừng toàn bộ host**.
- Đừng chặn quá trình khởi động: việc dài phải nằm trong vòng lặp, không đặt trước `await` đầu tiên.

### Đưa việc vào hàng đợi từ một request

Đừng fire-and-forget bằng `Task.Run` trong controller: việc có thể bị mất khi tắt ứng dụng, exception của nó không đi đâu cả, và các service scoped nó dùng bị dispose khi request kết thúc. Thay vào đó, hãy đưa một message vào hàng đợi (ví dụ `System.Threading.Channels`) để một background service đọc.

### Khi chạy trong process là chưa đủ

Hàng đợi trong bộ nhớ sẽ mất message nếu ứng dụng khởi động lại, và khi có nhiều instance thì mỗi instance chạy một bản job riêng. Với việc không được phép mất, hoặc chỉ được chạy một lần trên toàn bộ các instance, hãy dùng hàng đợi bền vững (RabbitMQ, Azure Service Bus) hoặc thư viện job như Hangfire hay Quartz.NET.

# Common mistakes

- Inject `DbContext` scoped vào hosted service.
- Bỏ qua cancellation token.
- Để exception thoát ra khỏi `ExecuteAsync` và làm sập ứng dụng.
- Fire-and-forget bằng `Task.Run` trong controller.
- Tưởng job định kỳ chỉ chạy một lần khi có nhiều instance.

# In practice

Hosted service phù hợp với các job nhỏ, chạy định kỳ hoặc "cố gắng hết sức" bên trong một ứng dụng. Khi công việc cần đáng tin cậy qua các lần khởi động lại và nhiều instance, các team chuyển sang message broker hoặc job scheduler, và người phỏng vấn thích nghe bạn biết giới hạn đó.

# Question: bg-scope
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Một `BackgroundService` nhận `ShopDbContext` qua constructor. Khi khởi động, ứng dụng ném lỗi "Cannot consume scoped service 'ShopDbContext' from singleton". Giải thích và sửa.

## Answer
Hosted service được đăng ký là singleton và sống suốt vòng đời ứng dụng, còn `DbContext` là scoped, chỉ nên sống trong một đơn vị công việc. Inject nó sẽ giữ một context mãi mãi, mà context không thread-safe và change tracker cứ lớn dần, nên cơ chế kiểm tra scope từ chối. Cách sửa là inject `IServiceScopeFactory`, và với mỗi lần chạy hoặc mỗi message, tạo scope bằng `CreateScope()`, lấy `DbContext` từ `scope.ServiceProvider`, làm việc, rồi dispose scope để context được dispose theo.

## Key points
- Hosted service là singleton
- DbContext là scoped
- Inject IServiceScopeFactory và tạo scope cho mỗi đơn vị công việc
- Dispose scope

## Why it matters
Lỗi phổ biến nhất khi viết background service.

# Question: bg-fireforget
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
Sau khi người dùng đăng ký, controller gọi `_ = Task.Run(() => _email.SendWelcomeAsync(user));` để response trả về nhanh. Điều gì có thể sai, và bạn sẽ làm gì thay thế?

## Answer
Có nhiều vấn đề. Công việc không được theo dõi: nếu ứng dụng tắt hoặc khởi động lại, email âm thầm bị mất. Exception bên trong task không ai quan sát, nên lỗi không được log hay retry. Nếu code gửi email dùng service scoped từ request, như `DbContext`, chúng có thể đã bị dispose khi request kết thúc, gây lỗi. Và khi tải cao không có giới hạn số task dồn lại. Thay vào đó tôi đưa một message vào hàng đợi, ví dụ một `Channel<T>` được đọc bởi `BackgroundService`, service này tạo scope cho mỗi message, log lỗi và retry; nếu email tuyệt đối không được mất, dùng hàng đợi bền vững hoặc thư viện job như Hangfire để nó sống sót qua các lần khởi động lại và chạy đúng với nhiều instance.

## Key points
- Mất khi tắt ứng dụng, không được theo dõi
- Exception không ai quan sát, không retry
- Service scoped bị dispose sau request
- Dùng hàng đợi cùng background service, hoặc hàng đợi bền vững để đảm bảo tin cậy

## Why it matters
Cho thấy bạn hiểu về độ tin cậy, không chỉ làm cho response nhanh.
