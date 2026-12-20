---
summary: Đóng gói, trừu tượng, kế thừa và đa hình là bốn ý tưởng nền tảng của OOP. Người phỏng vấn muốn mỗi tính chất được giải thích bằng ví dụ thật và vấn đề nó giải quyết.
---

# Lesson

"Giải thích bốn tính chất của OOP" thường là câu hỏi đầu tiên trong buổi phỏng vấn fresher. Một câu trả lời tốt nêu, cho mỗi tính chất, **nó là gì**, **một ví dụ cụ thể**, và **vì sao nó có ích**.

### Đóng gói (Encapsulation)

Giữ dữ liệu của object ở private và để lộ hành vi giữ nó hợp lệ.

```csharp
public class BankAccount
{
    public decimal Balance { get; private set; }   // không ai gán trực tiếp được

    public void Deposit(decimal amount)
    {
        if (amount <= 0) throw new ArgumentOutOfRangeException(nameof(amount));
        Balance += amount;
    }
}
```

*Vì sao:* class tự bảo vệ quy tắc của mình (không nạp tiền âm), và nơi gọi không phụ thuộc vào chi tiết bên trong.

### Trừu tượng (Abstraction)

Để lộ **cái gì** một thứ làm và ẩn đi **làm thế nào**. Nơi gọi dùng `INotifier.SendAsync(...)` mà không cần biết nó gửi email, SMS hay push.

*Vì sao:* bạn có thể thay đổi hoặc thay thế implementation mà không chạm vào code sử dụng nó.

### Kế thừa (Inheritance)

Một class dẫn xuất từ class khác và tái sử dụng các thành viên của nó: `class SavingsAccount : BankAccount`.

*Vì sao:* chia sẻ code cho quan hệ "là một" thật sự. Hãy dùng cẩn thận; composition thường là công cụ tốt hơn để tái sử dụng.

### Đa hình (Polymorphism)

Một lời gọi, hành vi khác nhau tuỳ object thực tế. Một `List<Shape>` có thể gọi `shape.Area()` và mỗi `Circle` hay `Rectangle` chạy phần override của riêng nó.

*Vì sao:* có thể thêm kiểu mới mà không phải sửa code duyệt qua chúng.

### Đóng gói và trừu tượng

Hai khái niệm này rất dễ lẫn. **Đóng gói** là về *bảo vệ state* bên trong một class (trường private, method có kiểm tra). **Trừu tượng** là về *ẩn sự phức tạp* sau một hợp đồng đơn giản hơn (một interface, một tên method). Một class có thể làm cả hai.

# Common mistakes

- Đọc thuộc định nghĩa mà không có ví dụ.
- Nói đóng gói và trừu tượng là một.
- Trình bày kế thừa như cách chính để tái sử dụng code.
- Định nghĩa đa hình chỉ là overloading.

# In practice

Chuẩn bị một ví dụ từ chính project của bạn cho mỗi tính chất, như "class `Order` của tôi chỉ đổi trạng thái qua `Ship()` và `Cancel()`". Người phỏng vấn nhớ ví dụ, và chúng dẫn tự nhiên tới các câu hỏi tiếp theo về interface, composition và SOLID.

# Question: fp-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Giải thích bốn tính chất của lập trình hướng đối tượng, kèm ví dụ cho mỗi tính chất.

## Answer
Đóng gói nghĩa là giữ dữ liệu của object ở private và chỉ thay đổi nó qua các method thực thi quy tắc; ví dụ, một `BankAccount` có `Balance` với setter private và chỉ thay đổi qua `Deposit` và `Withdraw`, các method này từ chối số tiền không hợp lệ. Trừu tượng nghĩa là để lộ cái một thứ làm mà ẩn đi cách làm: code gọi `INotifier.SendAsync` mà không biết nó gửi email hay SMS. Kế thừa nghĩa là một class tái sử dụng và mở rộng class khác, như `SavingsAccount : BankAccount`, phù hợp với quan hệ "là một" thật. Đa hình nghĩa là một lời gọi hành xử khác nhau tuỳ object thực tế: duyệt một `List<Shape>` và gọi `Area()` sẽ chạy phần override của từng hình, nên có thể thêm hình mới mà không sửa vòng lặp.

## Key points
- Đóng gói kèm ví dụ và lợi ích
- Trừu tượng kèm ví dụ và lợi ích
- Kế thừa kèm ví dụ
- Đa hình kèm ví dụ và lợi ích

## Why it matters
Thường là câu hỏi kỹ thuật đầu tiên; một câu trả lời rõ ràng, có ví dụ tạo ấn tượng tốt từ đầu.

# Question: fp-enc-vs-abs
intent: Comparison
format: OpenEnded
difficulty: 2
parent: fp-explain

## Prompt
Khác biệt giữa đóng gói và trừu tượng là gì? Nghe chúng có vẻ giống nhau.

## Answer
Đóng gói là về bảo vệ state của object: dữ liệu là private và chỉ thay đổi được qua các method giữ nó hợp lệ, nên không gì bên ngoài có thể đưa object vào trạng thái hỏng. Trừu tượng là về ẩn sự phức tạp: nơi gọi thấy một hợp đồng đơn giản, như một interface hay một method có tên rõ ràng, và không cần biết implementation đằng sau. Đóng gói chủ yếu là một class canh giữ chi tiết bên trong của nó; trừu tượng là về ranh giới giữa bên dùng và implementation. Chúng thường đi cùng nhau: một `PaymentService` sau interface `IPaymentService` là trừu tượng, còn các trường private và method có kiểm tra của nó là đóng gói.

## Key points
- Đóng gói: bảo vệ state, giữ nó hợp lệ
- Trừu tượng: ẩn cách làm, để lộ cái làm
- Một bên về chi tiết bên trong, bên kia về ranh giới
- Một ví dụ cho thấy cả hai

## Why it matters
Câu hỏi tiếp theo phổ biến nhất sau câu bốn tính chất.

# Question: fp-polymorphism-design
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Một method tính phí vận chuyển bằng một `switch` dài trên `order.ShippingType` ("Standard", "Express", "Pickup"), và cứ vài tháng lại có loại mới. Đa hình có thể giúp thế nào?

## Answer
Hiện tại mỗi loại vận chuyển mới nghĩa là phải sửa `switch`, và logic của một loại bị trộn lẫn với tất cả các loại khác. Với đa hình, tôi định nghĩa một interface như `IShippingMethod` với `decimal Cost(Order order)`, và mỗi loại một class: `StandardShipping`, `ExpressShipping`, `PickupShipping`. Code gọi chỉ gọi `method.Cost(order)` trên object nó có, được chọn một lần, ví dụ từ một dictionary hoặc qua dependency injection. Thêm loại mới nghĩa là thêm class mới, không phải sửa code đã có và đã được test. Với hai ba trường hợp ổn định thì `switch` là ổn; thay đổi này có lợi khi số loại cứ tăng lên hoặc mỗi loại có logic không đơn giản.

## Key points
- Xác định switch là điểm phình ra
- Interface cộng mỗi loại một class
- Nơi gọi gọi một method, hành vi thay đổi theo object
- Lưu ý khi nào switch vẫn ổn

## Why it matters
Cho thấy bạn áp dụng được đa hình, không chỉ định nghĩa nó.
