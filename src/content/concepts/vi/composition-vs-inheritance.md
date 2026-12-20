---
summary: Kế thừa nói "là một" và chia sẻ code bằng cách mở rộng class. Composition nói "có một" và chia sẻ code bằng cách giữ các object khác. Hãy ưu tiên composition, trừ khi quan hệ "là một" là thật và ổn định.
---

# Lesson

Có hai cách chính để tái sử dụng hành vi giữa các class.

- **Kế thừa (inheritance):** `class Manager : Employee`. Class con *là* một loại của class cha và nhận mọi thành viên của nó.
- **Composition:** `class Car { private readonly Engine _engine; }`. Class *có* các object khác và giao việc cho chúng.

### Vấn đề khi dùng kế thừa để tái sử dụng

Kế thừa gắn chặt class con với class cha. Class con phụ thuộc vào cách class cha được triển khai, không chỉ vào những gì nó cam kết, nên một thay đổi ở class cha có thể làm hỏng những class con bạn chưa từng thấy. Hệ phân cấp còn phình ra theo chiều ngang: hãy tưởng tượng thông báo có thể là email hoặc SMS, và khẩn cấp hoặc bình thường.

```csharp
// Kế thừa: mỗi tổ hợp một class
class EmailNotification { }
class UrgentEmailNotification : EmailNotification { }
class SmsNotification { }
class UrgentSmsNotification : SmsNotification { }  // và cứ thế cho mỗi kênh mới
```

Với composition, mỗi biến thể là một mảnh riêng để bạn kết hợp:

```csharp
public class Notification
{
    private readonly IChannel _channel;      // email, SMS, push...
    private readonly IPriorityPolicy _policy; // khẩn cấp, bình thường...

    public Notification(IChannel channel, IPriorityPolicy policy)
    {
        _channel = channel;
        _policy = policy;
    }

    public Task SendAsync(string to, string text) =>
        _channel.SendAsync(to, _policy.Format(text));
}
```

Hai kênh và hai chính sách cho bốn tổ hợp mà không cần bốn class, và bạn có thể thay các mảnh lúc chạy hoặc khi test.

### Khi nào kế thừa là đúng

Dùng kế thừa khi quan hệ "là một" là thật và ổn định, và class con có thể dùng ở bất cứ đâu class cha được mong đợi mà không gây bất ngờ (nguyên lý thay thế Liskov). Các điểm mở rộng của framework (`ControllerBase`, các class con của `Exception`) là ví dụ tốt.

# Common mistakes

- Dùng kế thừa chỉ để tái sử dụng vài method.
- Xây hệ phân cấp sâu (bốn tầng trở lên) mà không ai thay đổi an toàn được.
- Khẳng định kế thừa luôn xấu; nó phù hợp với quan hệ "là một" thật và ổn định.

# In practice

Phần lớn code .NET hiện đại dùng composition: service nhận các cộng tác viên qua constructor injection và giao việc cho chúng. Kế thừa xuất hiện chủ yếu ở nơi framework yêu cầu, và cho các kiểu exception tự định nghĩa.

# Question: cvi-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
"Ưu tiên composition hơn kế thừa" nghĩa là gì, và vì sao đó là lời khuyên phổ biến?

## Answer
Nó nghĩa là khi muốn tái sử dụng hành vi, bạn thường nên xây một class từ các object khác mà nó giữ và giao việc cho, thay vì kế thừa từ một class cha. Kế thừa gắn chặt class con với cách triển khai của class cha, nên thay đổi ở class cha có thể làm hỏng class con, và hệ phân cấp bùng nổ khi các hành vi thay đổi độc lập với nhau. Composition giữ các mảnh nhỏ và độc lập: bạn có thể kết hợp chúng tuỳ ý, thay thế lúc chạy, và thay bằng bản giả khi test. Kế thừa vẫn phù hợp khi có quan hệ "là một" thật, ổn định và class con có thể thay thế class cha ở mọi nơi.

## Key points
- Composition = có một, giao việc cho các object được giữ
- Kế thừa gắn chặt với cách triển khai của class cha
- Tổ hợp bùng nổ khi dùng kế thừa
- Composition dễ thay đổi và dễ test hơn
- Kế thừa vẫn phù hợp với quan hệ là-một thật, ổn định

## Why it matters
Người phỏng vấn dùng nó để xem bạn có suy luận được về thiết kế không, không chỉ thuộc lòng nguyên tắc.

# Question: cvi-scenario-square
intent: Scenario
format: OpenEnded
difficulty: 3
parent: cvi-explain

## Prompt
Một đồng nghiệp cho `Square` kế thừa `Rectangle`, override setter của `Width` để đặt luôn cả `Height`. Một hàm đặt chiều rộng hình chữ nhật là 4 và chiều cao là 5 giờ trả về diện tích 25 với hình vuông. Điều gì đã sai, và bạn sẽ mô hình hoá thế nào?

## Answer
`Square` phá vỡ kỳ vọng của code được viết cho `Rectangle`: nơi gọi giả định chiều rộng và chiều cao thay đổi độc lập, và phần override âm thầm vi phạm điều đó. Đây là vi phạm nguyên lý thay thế Liskov: class con phải dùng được ở mọi nơi class cha được dùng mà không làm thay đổi hành vi đúng. Trong hình học, hình vuông là hình chữ nhật, nhưng xét theo hành vi của class có thể thay đổi này thì không. Các phương án tốt hơn là làm các hình bất biến (khi đó hình vuông chỉ là hình chữ nhật có các cạnh bằng nhau, tạo qua một factory), hoặc cho cả hai một interface chung `IShape` với method `Area()` và không có setter chung, để không bên nào phải giả làm bên kia.

## Key points
- Class con thay đổi hành vi mà nơi gọi dựa vào
- Gọi tên nguyên lý thay thế Liskov
- "Là một" ngoài đời thực không giống "là một" về hành vi
- Đề xuất tính bất biến hoặc interface chung

## Why it matters
Một tình huống kinh điển kiểm tra bạn có hiểu điều gì khiến kế thừa an toàn không.
