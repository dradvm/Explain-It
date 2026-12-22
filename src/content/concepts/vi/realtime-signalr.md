---
summary: Với HTTP thông thường, server chỉ trả lời được chứ không tự mở lời. Polling, server-sent events và WebSocket giải quyết điều này theo các cách khác nhau, còn SignalR cho ASP.NET Core một mô hình đơn giản trên WebSocket, có sẵn kết nối lại và nhóm.
---

# Lesson

### Vấn đề

Với HTTP, client hỏi và server trả lời. Nhưng trong ứng dụng chat, trạng thái đơn hàng hay tỉ số trực tiếp, **server** mới là bên biết trước rằng có thay đổi.

### Bốn cách

| Cách | Hoạt động thế nào | Phù hợp với |
|---|---|---|
| Polling | Cứ vài giây lại hỏi | Đơn giản, chấp nhận trễ một chút |
| Long polling | Server giữ request cho đến khi có tin | Phương án dự phòng kiểu cũ |
| Server-sent events (SSE) | Một response kéo dài, chỉ từ server đến client | Thông báo, tiến độ, văn bản hiện dần |
| WebSocket | Kết nối lâu dài theo cả hai chiều | Chat, game, cùng chỉnh sửa |

**WebSocket** bắt đầu bằng một request HTTP xin "nâng cấp". Sau đó kết nối được giữ mở, và cả hai bên gửi được tin bất cứ lúc nào.

Đừng mặc nhiên chọn WebSocket. Nếu trạng thái mỗi giờ mới đổi một lần, cứ 30 giây hỏi một lần sẽ dễ làm, dễ mở rộng và dễ debug hơn.

### SignalR

**SignalR** là một phần của ASP.NET Core. Nó dùng WebSocket khi có thể, nếu không thì lùi về SSE hoặc long polling, và cho phép mỗi bên gọi method của bên kia. Phía server là một **hub**:

```csharp
[Authorize]
public class OrderHub(IOrderAccess access) : Hub
{
    public async Task WatchOrder(int orderId)
    {
        if (!await access.CanViewAsync(Context.UserIdentifier, orderId))
            throw new HubException("Not allowed.");
        await Groups.AddToGroupAsync(Context.ConnectionId, $"order-{orderId}");
    }
}

builder.Services.AddSignalR();
app.MapHub<OrderHub>("/hubs/orders");
```

Code ở nơi khác gửi tin qua `IHubContext`:

```csharp
public class OrderNotifier(IHubContext<OrderHub> hub)
{
    public Task StatusChanged(int orderId, string status) =>
        hub.Clients.Group($"order-{orderId}").SendAsync("StatusChanged", orderId, status);
}
```

Bạn có thể gửi cho tất cả (`Clients.All`), một người dùng (`Clients.User`), một nhóm hoặc chỉ người gọi. **Nhóm** (group) là một tập kết nối có tên.

### Phía React

```tsx
useEffect(() => {
  const connection = new HubConnectionBuilder()
    .withUrl(`${API_URL}/hubs/orders`)
    .withAutomaticReconnect()
    .build();

  const watch = () => connection.invoke('WatchOrder', orderId);
  connection.on('StatusChanged', (id, status) => { if (id === orderId) setStatus(status); });
  connection.onreconnected(async () => { await watch(); await reloadOrder(); });
  connection.start().then(watch).catch(console.error);

  return () => { connection.stop(); };
}, [orderId]);
```

Hàm dọn dẹp rất quan trọng: thiếu nó, mỗi lần vào trang sẽ để lại một kết nối đang mở.

### Những điều hay bị quên

- **Kết nối lại**: kết nối mới có id mới và không nằm trong nhóm nào, còn các tin gửi trong lúc mất mạng thì đã mất. Hãy vào lại nhóm và tải trạng thái hiện tại qua API thông thường.
- **Database mới là sự thật**: tin nhắn chỉ nói "có gì đó đã đổi". Lưu trước, rồi mới báo.
- **Hub chỉ tồn tại tạm thời**: mỗi lời gọi tạo một object hub mới, nên đừng giữ dữ liệu trong field của nó.
- **Bảo mật**: hub là một endpoint như mọi endpoint khác. Hãy kiểm tra ai được vào nhóm nào.

### Nhiều server

Mỗi server chỉ biết các kết nối của chính nó. Nếu người dùng nối với server A mà thay đổi xảy ra ở server B, tin sẽ không đến. **Backplane**, thường là Redis, chuyển tin giữa các server. Trừ khi client chỉ dùng WebSocket và bỏ qua bước thương lượng, bạn còn cần sticky session, để các request của một client luôn đến cùng một server.

Khi triển khai, hãy dùng một dịch vụ chạy liên tục, như Render hoặc Railway. Dịch vụ miễn phí tự ngủ sẽ làm rớt kết nối, và các function chạy ngắn không phải chỗ để đặt hub.

# Common mistakes

- Dùng WebSocket ở nơi polling mỗi 30 giây là đủ.
- Gửi dữ liệu riêng tư cho `Clients.All`.
- Không vào lại nhóm sau khi kết nối lại.
- Giữ trạng thái trong field của hub.
- Chỉ thử với một server rồi ngạc nhiên khi có hai.

# In practice

Một chỗ tốt để bắt đầu là thông báo hoặc trạng thái đơn hàng trực tiếp: nhỏ, có ích, và vẫn đúng khi mất một tin, vì trang luôn tải lại dữ liệu được.

# Question: sig-choose
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Server gửi cập nhật đến trình duyệt bằng cách nào? So sánh các lựa chọn và nói khi nào bạn chọn từng cách.

## Answer
Với HTTP thông thường, chỉ client mới bắt đầu được. Cách đơn giản nhất là polling: client cứ vài giây lại hỏi. Nó dễ làm và chạy ở mọi nơi, nhưng tốn request thừa và trễ tối đa một chu kỳ, nên tôi dùng khi cập nhật hiếm hoặc chấp nhận trễ. Server-sent events giữ một response HTTP luôn mở và server ghi tin vào đó. Chúng chỉ đi một chiều, hợp với thông báo hoặc tiến độ. WebSocket là kết nối lâu dài mà cả hai bên gửi được bất cứ lúc nào, hợp với chat, game và cùng chỉnh sửa. Nó tốn công hơn: phải quản lý kết nối mở, việc kết nối lại, và backplane khi có nhiều server. Trong ASP.NET Core tôi sẽ dùng SignalR, vì nó lo phần truyền tải, kết nối lại và nhóm. Tôi bắt đầu từ cách đơn giản nhất đáp ứng được nhu cầu.

## Key points
- HTTP: client bắt đầu
- Polling: đơn giản, trễ, thừa request
- SSE: chỉ từ server đến client
- WebSocket: hai chiều, vận hành phức tạp hơn
- Chọn theo nhu cầu; ASP.NET Core có SignalR

## Why it matters
Cho thấy bạn biết cân nhắc giữa giải pháp đơn giản và giải pháp ấn tượng.

# Question: sig-two-servers
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một chức năng thông báo bằng SignalR đang chạy tốt. Sau khi API được tăng từ một lên hai instance, khoảng một nửa người dùng không còn nhận được thông báo. Vì sao?

## Choices
- [ ] WebSocket chỉ cho phép một server trên mỗi tên miền :: Nhiều server đứng sau một tên miền là chuyện bình thường.
- [x] Mỗi instance chỉ biết các client nối với nó, nên tin gửi ở instance này không đến được instance kia :: Đúng. Redis backplane chia sẻ tin giữa các instance.
- [ ] Trình duyệt chặn kết nối thứ hai vì CORS :: Mỗi người dùng vẫn chỉ có một kết nối, và CORS không phụ thuộc vào số instance.

## Answer
Thay đổi xảy ra ở một instance, và nó gửi tin đến các kết nối của chính mình. Người dùng nối với instance kia không nhận được gì. Với `AddStackExchangeRedis`, mỗi instance phát tin qua Redis, và tất cả cùng chuyển đến client của mình. Cùng loại vấn đề này xuất hiện với cache trong bộ nhớ.

## Key points
- Kết nối thuộc về một instance
- Backplane chia sẻ tin giữa các instance
- Mọi thứ nằm trong bộ nhớ đều thành vấn đề khi có nhiều instance

## Why it matters
Kiểm tra bạn có nghĩ xa hơn một server không.

# Question: sig-reconnect
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Một người theo dõi đơn hàng trên điện thoại và bị mất mạng một phút. Sau đó kết nối trở lại, nhưng trang hiển thị trạng thái cũ và không nhận thêm cập nhật nào. Thiếu điều gì?

## Answer
Thiếu hai thứ. Một là các tin gửi trong lúc điện thoại mất mạng đã mất, vì mặc định SignalR không lưu chúng để gửi sau. Hai là kết nối mới có connection id mới và không thuộc nhóm của đơn này, nên tin mới cũng không đến. Trong `onreconnected`, tôi sẽ gọi lại `WatchOrder` để vào nhóm, rồi tải đơn hàng hiện tại qua API thông thường. Vào nhóm trước, tải sau thì không có khoảng hở ở giữa. `withAutomaticReconnect` cũng bỏ cuộc sau vài lần thử, mặc định khoảng 40 giây, nên với lần mất mạng lâu hơn, tôi xử lý `onclose` hoặc đưa cho nó danh sách thời gian chờ dài hơn. Nguyên tắc chung là database giữ sự thật, còn tin nhắn chỉ báo cho client rằng có gì đó đã đổi.

## Key points
- Tin bị lỡ không được gửi lại
- Tư cách thành viên nhóm mất theo kết nối cũ
- Vào lại nhóm trước, rồi tải trạng thái hiện tại
- Tự động kết nối lại có giới hạn
- Database là nguồn sự thật

## Why it matters
Tính năng thời gian thực dễ làm khi demo, còn ngoài đời thì đây là chỗ nó hỏng.
