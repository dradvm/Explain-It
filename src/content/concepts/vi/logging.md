---
summary: ILogger<T> ghi các log event có cấu trúc gồm level, message template và các thuộc tính có tên. Log tốt giúp bạn tìm ra chuyện gì đã xảy ra với một request ở production mà không làm lộ mật khẩu hay dữ liệu cá nhân.
---

# Lesson

Ở production bạn không thể gắn debugger. Log là cách để biết chuyện gì đã xảy ra.

### Dùng ILogger

```csharp
public class OrderService(ILogger<OrderService> logger, ShopDbContext db)
{
    public async Task<Order> PlaceAsync(PlaceOrder cmd)
    {
        logger.LogInformation("Placing order for customer {CustomerId} with {ItemCount} items",
            cmd.CustomerId, cmd.Items.Count);
        try
        {
            // ...
        }
        catch (DbUpdateException ex)
        {
            logger.LogError(ex, "Failed to save order for customer {CustomerId}", cmd.CustomerId);
            throw;
        }
    }
}
```

Category (`OrderService`) lấy từ `ILogger<T>`, nên bạn có thể lọc log theo từng class.

### Structured logging: dùng template, không nội suy chuỗi

```csharp
logger.LogInformation("Order {OrderId} shipped", order.Id);   // tốt
logger.LogInformation($"Order {order.Id} shipped");          // nên tránh
```

Với template, log provider lưu `OrderId` như một **thuộc tính**. Trong các công cụ như Seq, Elasticsearch, Application Insights hay Grafana Loki, bạn có thể truy vấn `OrderId = 1042` trên hàng triệu bản ghi. Nội suy chuỗi biến nó thành một chuỗi thường, và chuỗi vẫn bị tạo ra ngay cả khi level đó đang tắt.

### Level

| Level | Dùng cho |
|---|---|
| Trace / Debug | Chẩn đoán chi tiết khi phát triển |
| Information | Sự kiện quan trọng bình thường: đặt hàng, người dùng đăng nhập |
| Warning | Bất thường nhưng đã xử lý: thử lại lời gọi lỗi, đăng nhập sai |
| Error | Một thao tác thất bại: exception khi lưu dữ liệu |
| Critical | Ứng dụng không thể tiếp tục: không kết nối được database khi khởi động |

Cấu hình level tối thiểu theo category trong `appsettings.json`:

```json
"Logging": { "LogLevel": { "Default": "Information", "Microsoft.AspNetCore": "Warning" } }
```

### Liên kết các log

ASP.NET Core gắn một trace ID cho mỗi request. Đưa nó vào response lỗi và log giúp bạn tìm mọi dòng log của một request bị lỗi. Scope (`logger.BeginScope(...)`) thêm các thuộc tính như `OrderId` vào mọi log bên trong nó.

### Không bao giờ log secret

Mật khẩu, token, số thẻ đầy đủ, và dữ liệu cá nhân không cần thiết không được lọt vào log, vì log thường được lưu nhiều tháng và nhiều người đọc.

# Common mistakes

- Dùng nội suy chuỗi thay vì message template.
- Chỉ log message của exception, mất stack trace: hãy truyền exception làm tham số đầu tiên.
- Log rồi ném lại cùng một exception ở mọi tầng, tạo ra log trùng lặp gây nhiễu.
- Log mật khẩu, token hoặc dữ liệu cá nhân.
- Mọi thứ đều ở Information, hoặc mọi thứ đều ở Error.

# In practice

Phần lớn team dùng `ILogger` có sẵn với một provider như Serilog hoặc OpenTelemetry, gửi log về một hệ thống tập trung. Khi người dùng báo lỗi, bạn tìm theo trace ID, user ID hoặc order ID, điều chỉ làm được nếu bạn đã log chúng dưới dạng thuộc tính.

# Question: log-structured
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Dòng `_logger.LogError($"Payment failed for user {user.Email} with card {card.Number}: {ex.Message}");` có vấn đề gì và bạn viết lại thế nào?

## Answer
Có nhiều vấn đề. Nội suy chuỗi tạo ra chuỗi thường, nên không thể tìm `UserId` hay thông tin tương tự như một thuộc tính, và chuỗi vẫn bị tạo dù level đã bị lọc. Nó log số thẻ đầy đủ, đây là dữ liệu thanh toán nhạy cảm tuyệt đối không được log, còn email là dữ liệu cá nhân thường không cần thiết. Nó chỉ log `ex.Message`, làm mất kiểu exception, stack trace và inner exception. Phiên bản tốt hơn truyền exception và dùng template với định danh an toàn: `_logger.LogError(ex, "Payment failed for user {UserId} with card ending {CardLast4}", user.Id, card.Last4);`.

## Key points
- Dùng message template, không nội suy chuỗi
- Không bao giờ log số thẻ; tránh dữ liệu cá nhân không cần thiết
- Truyền object exception để giữ stack trace
- Log định danh an toàn dưới dạng thuộc tính

## Why it matters
Log tốt là kỹ năng thực tế mà người phỏng vấn kiểm tra được chỉ qua một dòng code.

# Question: log-levels
intent: Application
format: SingleChoice
difficulty: 1

## Prompt
Một lời gọi tới API vận chuyển bên ngoài bị lỗi, và code của bạn thử lại thành công ở lần thứ hai. Level log nào phù hợp cho lần lỗi đầu tiên?

## Choices
- [ ] Critical :: Ứng dụng vẫn ổn; không có gì ngừng hoạt động.
- [x] Warning :: Có chuyện bất thường xảy ra nhưng đã được xử lý.
- [ ] Error :: Thao tác cuối cùng đã thành công, nên không thể coi là thất bại.

## Answer
Warning: một sự kiện bất thường nhưng đã phục hồi được. Nếu mọi lần thử lại đều thất bại và thao tác bị huỷ, hãy log Error.

## Key points
- Warning cho sự kiện bất thường đã được xử lý
- Error khi thao tác thất bại

## Why it matters
Dùng đúng level giúp cảnh báo (alert) có ý nghĩa.
