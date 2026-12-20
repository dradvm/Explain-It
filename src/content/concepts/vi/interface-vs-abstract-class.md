---
summary: Interface là hợp đồng về những gì một kiểu làm được. Abstract class là implementation dang dở để class con hoàn thiện. Hãy chọn dựa trên thứ bạn cần chia sẻ.
---

# Lesson

Cả hai đều cho phép bạn viết code dựa trên abstraction thay vì class cụ thể. Chúng trả lời những câu hỏi khác nhau.

### Interface: "nó làm được gì?"

Interface là hợp đồng: một tập thành viên mà một kiểu hứa sẽ cung cấp. Nó không có state (không có trường instance). Một class có thể implement **nhiều** interface.

```csharp
public interface INotifier
{
    Task SendAsync(string to, string message);
}

public class EmailNotifier : INotifier { /* ... */ }
public class SmsNotifier   : INotifier { /* ... */ }
```

C# hiện đại cho phép interface có implementation mặc định cho method, nhưng chúng dùng để phát triển interface mà không làm hỏng các bên implement, không phải để chia sẻ logic thực sự.

### Abstract class: "nó là gì, đã xây được một phần?"

Abstract class không thể khởi tạo. Nó có thể chứa trường, constructor và method đã implement đầy đủ, cộng các thành viên `abstract` mà class con phải implement. Một class chỉ kế thừa được **một** class cơ sở.

```csharp
public abstract class Report
{
    public string Render() => Header() + Body() + Footer(); // thuật toán dùng chung

    protected virtual string Header() => $"Generated {DateTime.Now:d}\n";
    protected abstract string Body();                       // mỗi báo cáo tự điền phần này
    protected virtual string Footer() => "";
}
```

### Lựa chọn

| Dùng interface khi | Dùng abstract class khi |
|---|---|
| Các kiểu không liên quan chia sẻ một khả năng (`IComparable`, `IDisposable`) | Các kiểu liên quan chặt chẽ chia sẻ code và state thật |
| Bạn muốn thay implementation, ví dụ khi test | Bạn muốn một khung cố định với các bước cần điền |
| Một kiểu cần đóng nhiều vai trò | Một class cơ sở là đủ |

Một cách kết hợp phổ biến: interface cho hợp đồng, cộng một abstract base class tuỳ chọn implement các phần nhàm chán.

# Common mistakes

- Nói interface "không được có implementation nào" mà không nhắc tới thành viên mặc định.
- Dùng abstract class chỉ để chia sẻ một method helper, khoá mọi class con vào một hệ phân cấp.
- Quên rằng một class có thể implement nhiều interface nhưng chỉ kế thừa một class.

# In practice

Dependency injection trong ASP.NET Core được xây trên interface: controller phụ thuộc vào `IOrderService`, và test có thể truyền bản giả. Abstract class xuất hiện trong framework như các điểm mở rộng, như `ControllerBase` hay `BackgroundService`, nơi class cơ sở cung cấp phần khung và bạn override một method.

# Question: iac-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa interface và abstract class là gì? Khi nào bạn chọn mỗi cái?

## Answer
Interface định nghĩa một hợp đồng, các thành viên mà một kiểu hứa sẽ có, không có state instance; một class có thể implement nhiều interface. Abstract class là class cơ sở không thể khởi tạo: nó có thể chứa trường, constructor và method đã implement cùng với các thành viên abstract mà class con phải cung cấp, và một class chỉ kế thừa được một. Tôi chọn interface khi các kiểu không liên quan chia sẻ một khả năng hoặc khi tôi muốn thay implementation, ví dụ để inject bản giả khi test. Tôi chọn abstract class khi các kiểu liên quan chặt chẽ chia sẻ code hoặc state thật, như một khuôn mẫu mà class con điền vào các bước cụ thể.

## Key points
- Interface = hợp đồng, không có state instance
- Abstract class = implementation dang dở, có thể giữ state
- Nhiều interface so với một class cơ sở
- Đưa ra lý do cụ thể để chọn mỗi cái

## Why it matters
Được hỏi trong hầu hết vòng OOP; phần "khi nào chọn" là thứ phân biệt các câu trả lời.

# Question: iac-design-payments
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
Bạn đang thêm các nhà cung cấp thanh toán (thẻ, ví điện tử, chuyển khoản). Chúng chia sẻ một số logic: ghi log, thử lại và kiểm tra số tiền. Bạn sẽ tổ chức code thế nào?

## Answer
Tôi định nghĩa interface `IPaymentProvider` với method như `Task<PaymentResult> PayAsync(PaymentRequest request)`, vì phần còn lại của hệ thống chỉ cần hợp đồng đó và có thể lấy đúng nhà cung cấp qua dependency injection. Với logic dùng chung, tôi ưu tiên composition: thử lại và ghi log có thể là một decorator hoặc service helper nhỏ bọc bất kỳ nhà cung cấp nào, và kiểm tra số tiền có thể nằm trong một validator dùng trước khi gọi nhà cung cấp. Một abstract base class implement interface cũng hợp lý nếu mọi nhà cung cấp theo cùng các bước, nhưng nó gắn mọi nhà cung cấp vào một hệ phân cấp, nên tôi chỉ dùng nếu khung dùng chung ổn định. Test khi đó có thể dùng một `IPaymentProvider` giả.

## Key points
- Interface làm hợp đồng mà phần còn lại của hệ thống phụ thuộc vào
- Logic dùng chung được xử lý mà không ép kế thừa sâu
- Cân nhắc abstract base và nêu đánh đổi của nó
- Nhắc tới khả năng test hoặc DI

## Why it matters
Cho thấy bạn áp dụng được lựa chọn vào một bài toán thực tế và suy luận về đánh đổi.

# Question: iac-multiple
intent: Conceptual
format: SingleChoice
difficulty: 1

## Prompt
Phát biểu nào về C# là đúng?

## Choices
- [ ] Một class có thể kế thừa nhiều abstract class :: C# chỉ cho phép một class cơ sở.
- [x] Một class có thể implement nhiều interface nhưng chỉ kế thừa một class :: Đúng, đó là một lý do interface hợp với các "vai trò" mà một kiểu có thể đóng.
- [ ] Interface có thể khai báo trường instance :: Interface không thể giữ state instance.

## Answer
Một class có thể implement bao nhiêu interface cũng được nhưng chỉ kế thừa một class cơ sở, abstract hay không. Interface không thể khai báo trường instance.

## Key points
- Đơn kế thừa với class
- Implement nhiều interface

## Why it matters
Một kiểm tra nhanh làm nền cho thảo luận "khi nào chọn".
