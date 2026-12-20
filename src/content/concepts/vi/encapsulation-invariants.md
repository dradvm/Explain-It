---
summary: Đóng gói (encapsulation) nghĩa là một object tự bảo vệ dữ liệu của mình để nó không bao giờ rơi vào trạng thái không hợp lệ. Các quy tắc nó bảo vệ gọi là invariant (bất biến).
---

# Lesson

Một **invariant** là quy tắc luôn phải đúng với một object: tổng tiền đơn hàng không bao giờ âm, đơn đã giao luôn có ngày giao, ngày bắt đầu của một khoảng thời gian luôn trước ngày kết thúc. **Encapsulation** là cách khiến những quy tắc đó không thể bị phá vỡ: ẩn dữ liệu đi và chỉ cho phép thay đổi qua các method có kiểm tra quy tắc.

### Không có đóng gói

```csharp
public class Order
{
    public List<OrderLine> Lines = new();
    public string Status = "New";
    public DateTime? ShippedAt;
}

order.Status = "Shipped";        // nhưng ShippedAt vẫn là null
order.Lines.Clear();             // kể cả sau khi đã giao
```

Bất kỳ code nào ở bất cứ đâu cũng có thể phá vỡ quy tắc, nên mọi nơi đọc `Order` đều phải phòng thủ kiểm tra mọi thứ.

### Có đóng gói

```csharp
public class Order
{
    private readonly List<OrderLine> _lines = new();
    public IReadOnlyList<OrderLine> Lines => _lines;
    public OrderStatus Status { get; private set; } = OrderStatus.New;
    public DateTime? ShippedAt { get; private set; }

    public void AddLine(OrderLine line)
    {
        if (Status != OrderStatus.New) throw new InvalidOperationException("Order is locked.");
        _lines.Add(line);
    }

    public void Ship(DateTime now)
    {
        if (_lines.Count == 0) throw new InvalidOperationException("Cannot ship an empty order.");
        Status = OrderStatus.Shipped;
        ShippedAt = now;
    }
}
```

Giờ cách duy nhất để giao hàng cũng đặt luôn ngày giao, và các dòng không thể thay đổi sau khi giao. Quy tắc nằm ở một chỗ.

### Property không tự động là đóng gói

Một class có `public string Name { get; set; }` cho mọi trường thì có property nhưng không có sự bảo vệ thật. Đóng gói là về **những thao tác bạn cho phép**, không phải về cú pháp.

### Để lộ collection

Trả về `List<T>` cho phép nơi gọi thêm và xoá phần tử sau lưng bạn. Hãy để lộ `IReadOnlyList<T>` hoặc `IReadOnlyCollection<T>` và cung cấp method để thay đổi.

# Common mistakes

- Nghĩ auto-property với setter public là đóng gói.
- Để lộ `List<T>` có thể thay đổi qua property.
- Chỉ validate ở giao diện hoặc controller, nên các luồng code khác vẫn tạo được object không hợp lệ.

# In practice

Các class domain "giàu" như `Order` ở trên phổ biến trong ứng dụng nghiệp vụ. Ngay cả trong code CRUD đơn giản hơn, setter private, collection chỉ đọc và constructor bắt buộc các giá trị thiết yếu cũng ngăn được cả một lớp lỗi lớn.

# Question: enc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Đóng gói là gì, và vì sao một class có getter và setter public cho mọi trường lại không thực sự được đóng gói?

## Answer
Đóng gói nghĩa là một object giữ dữ liệu private và chỉ để lộ các thao tác giữ nó ở trạng thái hợp lệ, nên các quy tắc về dữ liệu, tức invariant, được thực thi ở một chỗ. Một class mà mọi trường đều có getter và setter public về mặt kỹ thuật có dùng property, nhưng bất kỳ nơi gọi nào vẫn có thể đặt bất kỳ giá trị nào, ví dụ đánh dấu đơn hàng đã giao mà không có ngày giao. Không có gì được bảo vệ, nên class không đảm bảo được gì và mọi nơi dùng phải tự kiểm tra dữ liệu. Đóng gói thật nghĩa là hạn chế setter và cung cấp các method có ý nghĩa như `Ship()` hay `AddLine()` kiểm tra quy tắc trước khi thay đổi trạng thái.

## Key points
- Dữ liệu private, thao tác public giữ nó hợp lệ
- Nhắc tới invariant hoặc quy tắc
- Setter public cho phép ai cũng phá vỡ quy tắc
- Method có ý nghĩa thay vì setter thô

## Why it matters
Phân biệt được hiểu thật với việc thuộc lòng "dùng trường private".

# Question: enc-collection
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Class này có vấn đề đóng gói gì, và bạn sẽ sửa thế nào?

```csharp
public class Classroom
{
    public const int Capacity = 30;
    public List<Student> Students { get; } = new();

    public void Enrol(Student s)
    {
        if (Students.Count >= Capacity) throw new InvalidOperationException("Full");
        Students.Add(s);
    }
}
```

## Answer
Property không có setter, nhưng nó trả về chính `List<Student>` có thể thay đổi, nên nơi gọi có thể bỏ qua `Enrol` và gọi thẳng `classroom.Students.Add(...)`, phá vỡ quy tắc sĩ số. Cách sửa là giữ danh sách private và để lộ một view chỉ đọc, rồi cho mọi thay đổi đi qua các method có kiểm tra quy tắc:

```csharp
private readonly List<Student> _students = new();
public IReadOnlyList<Student> Students => _students;
```

Khi đó `Enrol` thêm vào `_students`, và một method `Unenrol` lo việc xoá.

## Key points
- Getter để lộ danh sách có thể thay đổi
- Nơi gọi có thể bỏ qua kiểm tra sĩ số
- Danh sách private cộng view `IReadOnlyList<T>`
- Thay đổi chỉ qua method

## Why it matters
Một chỗ rò rỉ tinh vi và rất phổ biến mà người phỏng vấn thích chỉ ra.
