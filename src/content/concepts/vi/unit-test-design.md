---
summary: Một unit test tốt kiểm tra một hành vi qua method public, có tên nói rõ quy tắc, và chỉ hỏng khi quy tắc đó bị phá. Hãy thay các dependency chậm hoặc khó đoán bằng test double, còn lại giữ nguyên đồ thật.
---

# Lesson

### Thế nào là một test tốt

- Nó kiểm tra **hành vi**, không kiểm tra code bên trong được viết thế nào.
- Tên nói rõ quy tắc: `Order_over_500k_ships_free`, không phải `Test1`.
- Lần nào cũng cho cùng kết quả, dù chạy riêng hay chạy cùng các test khác.
- Khi nó hỏng, bạn biết cái gì đã hỏng.

Hãy viết theo cấu trúc **Arrange, Act, Assert** (chuẩn bị, thực hiện, kiểm tra), mỗi test một hành động.

### Test double

**Test double** là thứ đóng thế cho một dependency thật. Nhiều người gọi tất cả là "mock", nhưng phân biệt được thì có ích:

| Loại | Nó làm gì | Ví dụ |
|---|---|---|
| Stub | Trả về câu trả lời soạn sẵn | Dịch vụ giá luôn trả về 100 |
| Mock | Ghi lại lời gọi để bạn kiểm tra | "Đã gửi một email" |
| Fake | Bản đơn giản nhưng chạy được | Repository dùng một list trong bộ nhớ |

### Một ví dụ

```csharp
public class OrderService(IOrderRepository orders, IEmailSender email, TimeProvider clock)
{
    public async Task<bool> CancelAsync(int id)
    {
        var order = await orders.FindAsync(id);
        if (order is null || clock.GetUtcNow() - order.CreatedAt > TimeSpan.FromHours(24))
            return false;

        order.Status = OrderStatus.Cancelled;
        await orders.SaveAsync(order);
        await email.SendAsync(order.CustomerEmail, "Your order was cancelled");
        return true;
    }
}
```

Với thư viện NSubstitute (Moq cũng tương tự):

```csharp
[Fact]
public async Task Order_older_than_24_hours_cannot_be_cancelled()
{
    // Arrange: chuẩn bị
    var now = new DateTimeOffset(2026, 1, 10, 12, 0, 0, TimeSpan.Zero);
    var order = new Order { Id = 1, CreatedAt = now.AddHours(-25), CustomerEmail = "an@example.com" };
    var orders = Substitute.For<IOrderRepository>();
    orders.FindAsync(1).Returns(order);
    var email = Substitute.For<IEmailSender>();
    var clock = Substitute.For<TimeProvider>();
    clock.GetUtcNow().Returns(now);
    var service = new OrderService(orders, email, clock);

    // Act: thực hiện
    var cancelled = await service.CancelAsync(1);

    // Assert: kiểm tra
    Assert.False(cancelled);
    Assert.Equal(OrderStatus.New, order.Status);
    await email.DidNotReceiveWithAnyArgs().SendAsync(default!, default!);
}
```

Đồng hồ cũng là một dependency. Nếu service dùng `DateTime.UtcNow` bên trong, bạn không thể test quy tắc 24 giờ một cách tin cậy. .NET có `TimeProvider` cho việc này.

### Thay cái gì, và không thay cái gì

- **Thay** những thứ chậm, khó đoán hoặc có tác động thật: mạng, email, thanh toán, đồng hồ, giá trị ngẫu nhiên.
- **Giữ nguyên** các class đơn giản của bạn, phép tính và object dữ liệu.
- **Đừng mock database context** (`DbContext`). Mock không cho biết truy vấn có chạy đúng không. Hãy test truy vấn với database thật trong integration test.

Nếu một test cần tám mock, có lẽ class đó làm quá nhiều việc. Test đang nói với bạn về thiết kế.

### Test những trường hợp nào?

Với mỗi quy tắc: một trường hợp bình thường, **giá trị biên** (đúng 24 giờ, hơn một chút), và trường hợp sai hoặc thiếu dữ liệu. Trong xUnit, `[Theory]` chạy một test với nhiều đầu vào:

```csharp
[Theory]
[InlineData(499_999, 30_000)]
[InlineData(500_000, 0)]
public void Shipping_is_free_from_500k(int total, int expectedFee) =>
    Assert.Equal(expectedFee, Shipping.Fee(total));
```

### Độ bao phủ

**Code coverage** cho biết những dòng nào đã chạy trong lúc test, không cho biết kết quả có được kiểm tra không. Coverage thấp nói rằng có chỗ chưa được test. Coverage cao không chứng minh chất lượng.

# Common mistakes

- Kiểm tra rằng một method được gọi, trong khi có thể kiểm tra kết quả.
- Chép công thức từ code vào test, khiến cả hai cùng sai.
- Test phụ thuộc vào thứ tự chạy hoặc vào dữ liệu dùng chung.
- Dùng đồng hồ thật, mạng thật hoặc giá trị ngẫu nhiên.
- Chưa bao giờ thấy test đó hỏng.

# In practice

Khi sửa bug, hãy viết trước một test bị hỏng vì bug đó, rồi mới sửa code. Bạn chứng minh được mình đã tìm đúng nguyên nhân, và nếu bug quay lại thì sẽ bị phát hiện.

# Question: utd-doubles
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Mock là gì? Khi nào bạn dùng, và khi nào không?

## Answer
Mock là thay một dependency thật bằng một object tôi kiểm soát được trong test. Nói chặt chẽ thì stub trả về câu trả lời soạn sẵn, mock cho tôi kiểm tra những lời gọi đã xảy ra, còn fake là bản đơn giản nhưng chạy được, như repository trong bộ nhớ. Tôi dùng chúng cho thứ chậm, khó đoán hoặc có tác động thật: dịch vụ email, API thanh toán, đồng hồ. Nhờ vậy test chạy nhanh và tôi tạo được tình huống như thanh toán thất bại. Tôi không mock các class đơn giản của mình, và không mock `DbContext`, vì như thế không biết truy vấn có chạy đúng không; integration test với database thật thì biết. Nếu tôi mock quá nhiều, test chỉ lặp lại cách cài đặt, nên hỏng mỗi khi refactor mà vẫn bỏ sót bug thật.

## Key points
- Thay dependency bằng thứ mình kiểm soát
- Stub, mock và fake khác nhau
- Dùng cho thứ chậm, khó đoán hoặc bên ngoài
- Không dùng cho object đơn giản hay DbContext
- Quá nhiều mock: test dễ vỡ hoặc class làm quá nhiều việc

## Why it matters
Cho thấy bạn dùng mock có lý do, không phải trong mọi test.

# Question: utd-clock
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một test tạo đơn hàng "24 giờ trước" bằng `DateTime.UtcNow.AddHours(-24)`, còn service so sánh nó với `DateTime.UtcNow` của riêng mình, theo điều kiện `> 24 giờ`. Test mong rằng đơn vẫn huỷ được, nhưng lại hỏng. Cách sửa tốt nhất là gì?

## Choices
- [ ] Dùng `AddHours(-23)` trong test :: Test sẽ qua, nhưng giá trị biên, tức trường hợp đáng quan tâm, không còn được kiểm tra.
- [ ] Chạy lại test khi nó hỏng :: Test sai ngay từ thiết kế. Chạy lại chỉ che giấu vấn đề.
- [x] Truyền `TimeProvider` vào service và đặt thời gian cố định trong test :: Đúng. Cả hai bên dùng cùng một thời điểm, nên test được đúng 24 giờ.

## Answer
Giữa hai lời gọi có một chút thời gian trôi qua, nên đơn hàng đã hơn 24 giờ một chút khi service kiểm tra. Điều đó có lộ ra hay không còn tuỳ độ chính xác của đồng hồ, khiến test lúc qua lúc hỏng. Khi thời gian là một dependency, chính test quyết định "bây giờ" là lúc nào.

## Key points
- Hai lần gọi đồng hồ cho hai giá trị khác nhau
- Thời gian là một dependency
- Đồng hồ cố định giúp test được giá trị biên

## Why it matters
Thời gian là một trong những nguyên nhân phổ biến nhất khiến test lúc qua lúc hỏng.

# Question: utd-review
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Test này yếu ở chỗ nào?

```csharp
[Fact]
public async Task Test1()
{
    var orders = Substitute.For<IOrderRepository>();
    orders.FindAsync(1).Returns(new Order { Id = 1 });
    var service = new OrderService(orders, Substitute.For<IEmailSender>(), TimeProvider.System);

    await service.CancelAsync(1);

    await orders.Received().FindAsync(1);
}
```

## Answer
Tên test không nói gì về quy tắc. Quan trọng hơn, nó chỉ kiểm tra rằng `FindAsync` được gọi, một chi tiết cài đặt. Service có thể từ chối huỷ, hoặc không bao giờ lưu, mà test vẫn qua. Thực tế `CreatedAt` không được gán, nên đơn hàng trông như đã nhiều thế kỷ tuổi và việc huỷ bị từ chối, mà không ai nhận ra. Nó còn dùng đồng hồ thật. Tôi sẽ đặt tên là `Recent_order_is_cancelled`, dùng thời gian cố định, tạo đơn từ một giờ trước, và kiểm tra kết quả: method trả về true, trạng thái là `Cancelled`, và đơn đã được lưu. Tôi sẽ kiểm tra có đúng một email được gửi, vì đó là tác động thấy được từ bên ngoài. Sau đó tôi cố ý làm hỏng code để thấy test hỏng.

## Key points
- Tên không nêu quy tắc
- Kiểm tra lời gọi, không kiểm tra kết quả
- Dữ liệu test không khớp với ý định
- Dùng thời gian cố định và kiểm tra kết quả
- Phải thấy test hỏng một lần

## Why it matters
Nhận xét một test cho thấy sự hiểu biết rõ hơn là đọc lại định nghĩa.
