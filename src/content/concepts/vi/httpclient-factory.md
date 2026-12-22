---
summary: Tạo rồi dispose một HttpClient mới cho mỗi lời gọi có thể làm cạn socket, còn một client static duy nhất lại bỏ qua thay đổi DNS. IHttpClientFactory quản lý connection pool giúp bạn, và là nơi cấu hình timeout, base address và chính sách retry.
---

# Lesson

API của bạn cần gọi một nhà cung cấp thanh toán hoặc dịch vụ vận chuyển. Cách viết hiển nhiên lại có bẫy:

```csharp
// Đừng làm thế này cho mỗi request
using var client = new HttpClient();
var response = await client.GetAsync("https://api.shipping.vn/rates");
```

`HttpClient` có thể dispose, nhưng dispose sẽ đóng kết nối, và socket nằm ở trạng thái `TIME_WAIT` một thời gian. Khi tải cao, tạo một client cho mỗi request có thể **làm cạn số socket khả dụng**, lỗi kiểu "Only one usage of each socket address is normally permitted". Ngược lại, một client `static` dùng mãi mãi thì tái sử dụng được kết nối nhưng không bao giờ nhận ra **thay đổi DNS**.

### IHttpClientFactory

Factory gom và luân chuyển các handler bên dưới, giải quyết cả hai vấn đề.

**Typed client** (khuyên dùng):

```csharp
builder.Services.AddHttpClient<ShippingClient>(client =>
{
    client.BaseAddress = new Uri(builder.Configuration["Shipping:BaseUrl"]!);
    client.Timeout = TimeSpan.FromSeconds(10);
})
.AddStandardResilienceHandler();   // retry, circuit breaker, timeout (Microsoft.Extensions.Http.Resilience)

public class ShippingClient(HttpClient http)
{
    public async Task<RateDto?> GetRateAsync(string from, string to, CancellationToken ct)
    {
        using var response = await http.GetAsync($"rates?from={from}&to={to}", ct);
        if (response.StatusCode == HttpStatusCode.NotFound) return null;
        response.EnsureSuccessStatusCode();
        return await response.Content.ReadFromJsonAsync<RateDto>(ct);
    }
}
```

Các service inject `ShippingClient`, lớp này bọc chi tiết HTTP sau các method có ý nghĩa và dễ thay thế khi test. **Named client** (`AddHttpClient("shipping", ...)` + `factory.CreateClient("shipping")`) là một lựa chọn khác.

### Gọi dịch vụ bên ngoài cho đúng

- **Timeout:** mặc định là 100 giây, quá dài cho một request mà người dùng đang chờ.
- **Retry** chỉ cho lỗi tạm thời (timeout, 5xx, 429) và chỉ với thao tác idempotent, có backoff.
- **Truyền** `CancellationToken` để request bị bỏ dở dừng lại.
- **Xử lý lỗi**: sự cố của bên thứ ba nên thành một lỗi rõ ràng hoặc phương án dự phòng, không phải exception không được xử lý.
- Không bao giờ chặn bằng `.Result`.

### Bẫy về vòng đời

Typed client được đăng ký là transient. Inject nó vào một **singleton** sẽ giữ `HttpClient` đó mãi mãi và đưa vấn đề DNS quay lại; trong singleton, hãy inject `IHttpClientFactory` và tạo client khi cần.

# Common mistakes

- `new HttpClient()` trong `using` cho mỗi request.
- Một `HttpClient` static không bao giờ thấy thay đổi DNS.
- Không có timeout, hoặc để mặc định 100 giây cho lời gọi mà người dùng đang chờ.
- Retry các request `POST` không idempotent, gây trùng lặp.
- Inject typed client vào singleton.

# In practice

Hầu như backend nào cũng gọi service khác: cổng thanh toán, nhà cung cấp SMS, microservice nội bộ. Typed client có base address, timeout và resilience handler là mẫu chuẩn trong .NET hiện đại.

# Question: hcf-sockets
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Khi tải cao, một API gọi dịch vụ thời tiết bắt đầu lỗi socket. Mỗi lời gọi đều làm `using var client = new HttpClient();`. Giải thích vấn đề và cách sửa.

## Answer
Dispose một `HttpClient` sẽ đóng kết nối của nó, và hệ điều hành giữ mỗi socket đã đóng ở trạng thái `TIME_WAIT` một thời gian. Tạo rồi dispose client cho mỗi request khi tải cao sẽ mở kết nối mới nhanh hơn tốc độ giải phóng socket cũ, nên hết cổng khả dụng và lời gọi lỗi socket. Cách sửa là tái sử dụng kết nối qua `IHttpClientFactory`: đăng ký typed client bằng `AddHttpClient<WeatherClient>`, cấu hình base address và timeout hợp lý, rồi inject `WeatherClient`. Factory gom và luân chuyển các handler bên dưới, nên kết nối được tái sử dụng mà vẫn nhận được thay đổi DNS, khác với client static. Tôi cũng thêm resilience handler cho các lỗi tạm thời.

## Key points
- Dispose theo request để lại socket ở TIME_WAIT
- Cạn socket khi tải cao
- IHttpClientFactory gom và luân chuyển handler
- Typed client có base address và timeout
- Client static bỏ lỡ thay đổi DNS

## Why it matters
Một sự cố production nổi tiếng của .NET mà người phỏng vấn thích hỏi.

# Question: hcf-retry
intent: Scenario
format: SingleChoice
difficulty: 3
parent: hcf-sockets

## Prompt
Bạn thêm retry tự động cho mọi lời gọi tới nhà cung cấp thanh toán. Lời gọi nào nguy hiểm nếu retry một cách mù quáng?

## Choices
- [ ] `GET /payments/{id}` để kiểm tra trạng thái thanh toán :: GET là idempotent; lặp lại không thay đổi gì.
- [x] `POST /payments` để trừ tiền thẻ :: Nếu request đầu đã thành công nhưng mất response, retry có thể trừ tiền hai lần, trừ khi nhà cung cấp hỗ trợ idempotency key.
- [ ] `DELETE /cards/{id}` để xoá thẻ đã lưu :: DELETE là idempotent; thẻ vẫn ở trạng thái đã xoá.

## Answer
Retry một `POST` không idempotent có thể trừ tiền trùng. Chỉ retry thao tác idempotent, hoặc gửi idempotency key mà nhà cung cấp hỗ trợ để lần retry trả về kết quả ban đầu.

## Key points
- Chỉ retry thao tác idempotent
- Dùng idempotency key cho POST

## Why it matters
Kết nối ngữ nghĩa HTTP với một lỗi thực tế tốn kém.
