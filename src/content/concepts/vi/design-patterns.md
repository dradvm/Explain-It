---
summary: Design pattern là những giải pháp đã được kiểm chứng, có tên gọi, cho các vấn đề lặp lại. Fresher nên giải thích được vài mẫu phổ biến, như Singleton, Factory, Strategy, Repository và Observer, và nói được khi nào mỗi mẫu có ích, khi nào là thừa.
---

# Lesson

Một **design pattern** là một khuôn mẫu tái sử dụng được để giải một vấn đề thiết kế thường gặp. Pattern cho team một bộ từ vựng chung: nói "dùng strategy ở đây" truyền đạt cả một thiết kế chỉ trong hai từ. Hãy biết rõ vài mẫu thay vì biết lơ mơ nhiều mẫu.

### Singleton: đúng một instance

Đảm bảo một class chỉ có một instance dùng chung. Trong .NET hiện đại, **đừng** tự viết singleton static; hãy đăng ký service là singleton trong DI:

```csharp
builder.Services.AddSingleton<IExchangeRateCache, ExchangeRateCache>();
```

Như vậy nó vẫn inject được và test được. Singleton phải thread-safe, vì mọi request đều dùng chung nó.

### Factory: tập trung việc tạo object

Khi việc tạo class nào phụ thuộc vào đầu vào, hãy đặt quyết định đó ở một chỗ:

```csharp
public class NotifierFactory(IServiceProvider sp)
{
    public INotifier Create(Channel channel) => channel switch
    {
        Channel.Email => sp.GetRequiredService<EmailNotifier>(),
        Channel.Sms   => sp.GetRequiredService<SmsNotifier>(),
        _ => throw new ArgumentOutOfRangeException(nameof(channel))
    };
}
```

### Strategy: các thuật toán thay thế cho nhau

Định nghĩa một họ hành vi đằng sau một interface và chọn một cái lúc chạy:

```csharp
public interface IShippingCost { decimal For(Order order); }
public class StandardShipping : IShippingCost { /* ... */ }
public class ExpressShipping  : IShippingCost { /* ... */ }
```

Thay thế các câu lệnh `switch` ngày càng dài và giúp mỗi hành vi test được riêng.

### Repository: ranh giới truy cập dữ liệu giống một tập hợp

Che giấu nơi lưu trữ sau các method như `GetByIdAsync` và `AddAsync`. Hữu ích khi bạn muốn code nghiệp vụ độc lập với nguồn dữ liệu. Với EF Core, `DbContext` vốn đã đóng vai repository và unit of work, nên một repository generic bọc nó thường không thêm được bao nhiêu.

### Observer: thông báo cho bên đăng ký khi có thay đổi

Một object phát event và các object khác đăng ký, mà bên phát không cần biết họ là ai. Event của C#, data binding trong giao diện và hàng đợi message đều theo mẫu này.

### Pattern là công cụ, không phải mục tiêu

Áp dụng một pattern khi bạn có đúng vấn đề nó giải quyết. Thêm factory và strategy "phòng khi cần" tạo ra tầng gián tiếp khiến code đơn giản trở nên khó theo dõi.

# Common mistakes

- Liệt kê tên pattern mà không giải thích được vấn đề mỗi mẫu giải quyết.
- Viết singleton static có state thay đổi được trong web app.
- Áp dụng pattern ở khắp nơi để phòng xa.
- Theo thói quen bọc EF Core trong repository generic mà không có lý do.

# In practice

Bạn sẽ gặp singleton do DI quản lý, strategy (thường là nhiều implementation của một interface), factory, và mẫu observer qua event và messaging. Khi phỏng vấn, hãy giải thích một pattern bằng ví dụ cụ thể từ chính code của bạn.

# Question: dp-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Giải thích hai design pattern bạn biết: mỗi mẫu giải quyết vấn đề gì và một ví dụ khi nào bạn dùng nó.

## Answer
Mẫu Strategy giải quyết vấn đề lựa chọn giữa nhiều hành vi thay thế được cho nhau mà không cần một chuỗi `if` hay `switch` ngày càng dài. Bạn định nghĩa một interface, như `IShippingCost` với method `For(order)`, và mỗi hành vi một class, như giao hàng tiêu chuẩn, hoả tốc và nhận tại cửa hàng. Nơi gọi làm việc với interface, nên thêm một lựa chọn mới chỉ là thêm một class, và mỗi lựa chọn có thể unit test riêng. Mẫu Singleton đảm bảo chỉ tồn tại một instance của class, phù hợp với object dùng chung, tốn kém khi tạo và thread-safe như bộ đệm trong bộ nhớ. Trong ASP.NET Core, tôi triển khai nó bằng cách đăng ký service với `AddSingleton` thay vì viết instance static, để nó vẫn inject được và test được.

## Key points
- Nêu vấn đề mỗi pattern giải quyết
- Một ví dụ cụ thể cho mỗi mẫu
- Giải thích lợi ích
- Nhắc tới singleton qua DI hoặc thread safety

## Why it matters
Pattern là chủ đề thường gặp với fresher; giải thích được vấn đề quan trọng hơn thuộc tên.

# Question: dp-singleton-state
intent: Debugging
format: OpenEnded
difficulty: 3
parent: dp-explain

## Prompt
Một `CartService` đăng ký bằng `AddSingleton` lưu các món trong giỏ hàng của người dùng hiện tại trong một trường private `List<CartItem>`. Người dùng báo thấy món hàng của người khác. Vì sao, và cần thay đổi gì?

## Answer
Singleton có một instance dùng chung cho mọi request và mọi người dùng trong suốt vòng đời ứng dụng, nên một danh sách duy nhất chứa món hàng của tất cả mọi người trộn lẫn, và các request đồng thời cùng sửa nó một lúc, đó còn là race condition vì `List<T>` không thread-safe. Dữ liệu riêng của người dùng không được nằm trong trường của singleton. Giỏ hàng nên được lưu theo từng người dùng, ví dụ trong database theo user ID, hoặc trong distributed cache hay session, và khi đó service có thể là scoped hoặc vẫn là singleton không state, chỉ tải và lưu giỏ hàng cho người dùng hiện tại. Singleton chỉ nên giữ state dùng chung, thread-safe, như cấu hình hay bộ đệm dữ liệu giống nhau với mọi người.

## Key points
- Một instance dùng chung cho mọi người dùng
- Trộn lẫn dữ liệu người dùng và tranh chấp trên danh sách
- Lưu dữ liệu riêng theo người dùng, không trong trường của singleton
- Singleton chỉ cho state dùng chung, thread-safe

## Why it matters
Một lỗi thực tế kiểm tra hiểu biết về cả pattern lẫn vòng đời service.
