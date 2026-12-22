---
summary: Record là kiểu ngắn gọn dành cho dữ liệu, được so sánh theo giá trị và thường không thay đổi sau khi tạo. Pattern matching kiểm tra hình dạng của một giá trị và đọc từ nó trong một bước, còn switch expression biến các kiểm tra đó thành một bảng rõ ràng.
---

# Lesson

### Record

```csharp
public record OrderDto(int Id, string Customer, decimal Total);
```

Từ một dòng này, trình biên dịch tạo ra constructor, các property, so sánh theo giá trị, `ToString` dễ đọc và hỗ trợ `with`:

```csharp
var a = new OrderDto(1, "An", 200_000m);
var b = a with { Total = 180_000m };          // một bản sao với một thay đổi

Console.WriteLine(a == new OrderDto(1, "An", 200_000m));   // True: cùng giá trị
Console.WriteLine(a.Total);                                // 200000: a không đổi
```

Các property của record kiểu này là `init`: bạn đặt giá trị lúc tạo object, và không đổi được sau đó.

| Kiểu | Loại | So sánh | Thường dùng cho |
|---|---|---|---|
| `class` | Tham chiếu | Theo tham chiếu | Entity và service |
| `record` | Tham chiếu | Theo giá trị | DTO, message, kết quả |
| `record struct` | Giá trị | Theo giá trị | Giá trị nhỏ như một điểm toạ độ |
| `struct` | Giá trị | Theo giá trị | Giá trị nhỏ, ít khi tự viết |

`record struct` vẫn thay đổi được, trừ khi bạn viết `readonly record struct`.

`with` tạo bản sao **nông**: một `List` bên trong vẫn được cả hai object dùng chung. Và phép so sánh xét list đó theo tham chiếu, nên hai record có list giống hệt nhau vẫn không bằng nhau.

### Đừng dùng record cho entity của EF Core

Entity có danh tính riêng: khách hàng có id 5 vẫn là khách đó sau khi đổi địa chỉ. EF Core cũng theo dõi entity theo tham chiếu và thay đổi chúng. Hãy dùng class ở đó, và dùng record cho dữ liệu đi vào và đi ra khỏi API.

### Pattern matching

`is` kiểm tra kiểu và cho bạn một biến trong cùng một bước:

```csharp
if (shape is Circle c) Console.WriteLine(c.Radius);
if (customer is { IsActive: true, Orders.Count: > 0 }) SendOffer(customer);
if (input is not null) Process(input);
```

Property pattern như `{ IsActive: true }` cho kết quả false khi object là `null`, nên không cần kiểm tra riêng.

### Switch expression

```csharp
decimal ShippingFee(Order order) => order switch
{
    { Total: >= 500_000m }              => 0m,
    { City: "Hanoi" or "Da Nang" }      => 20_000m,
    { Weight: > 10 }                    => 80_000m,
    _                                   => 40_000m,
};
```

Nó trả về một giá trị, và dòng khớp **đầu tiên** sẽ thắng, nên thứ tự rất quan trọng. `_` khớp với mọi thứ còn lại. Nếu không có nó, trình biên dịch cảnh báo khi còn trường hợp chưa xét, và lúc chạy, giá trị không khớp sẽ ném `SwitchExpressionException`.

### Pattern matching hay đa hình?

- Nhiều **kiểu** mà bạn sẽ còn thêm, với các thao tác cố định: virtual method trên từng kiểu tốt hơn.
- Tập kiểu cố định, nhưng có thêm **thao tác** hoặc quy tắc mới về dữ liệu: `switch` giữ quy tắc ở một chỗ.

# Common mistakes

- Nghĩ rằng record không bao giờ thay đổi. Property viết với `set`, hoặc list bên trong, vẫn thay đổi được.
- Tưởng `with` tạo bản sao sâu.
- Đặt trường hợp tổng quát trước trường hợp đặc biệt trong `switch`. Nếu nó bao trùm hết, trình biên dịch báo lỗi; nếu chỉ chồng lấn một phần, bạn nhận kết quả sai mà không có cảnh báo.
- Dùng record cho entity của EF Core.

# In practice

Một phong cách phổ biến trong API hiện đại là record cho mỗi request và response, class cho mỗi entity, và `switch` expression để chuyển kết quả thành mã trạng thái.

# Question: recd-when
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Khi nào bạn dùng `record` thay cho `class`?

## Answer
Tôi dùng record khi kiểu đó chỉ là dữ liệu và hai object cùng giá trị nên được coi là bằng nhau: DTO, message, kết quả của một thao tác, hoặc giá trị như tiền. Một dòng cho tôi constructor, property `init`, so sánh theo giá trị, `ToString` hữu ích, và `with` để tạo bản sao có thay đổi. Tôi dùng class khi object có danh tính hoặc hành vi, như entity của EF Core hoặc service. Khách hàng có id 5 vẫn là khách đó khi đổi địa chỉ, nên so sánh theo giá trị ở đó là sai. Tôi luôn nhớ hai giới hạn: `with` chỉ sao chép cấp đầu tiên, và list bên trong record được so theo tham chiếu, đồng thời vẫn thay đổi được.

## Key points
- Record: dữ liệu, so sánh theo giá trị
- Class: danh tính, hành vi, entity của EF Core
- Property init và with
- Sao chép nông, và list vẫn thay đổi được

## Why it matters
Câu hỏi quen thuộc về C# hiện đại, và lựa chọn này có mặt trong mọi API.

# Question: recd-switch-order
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Đoạn này in ra gì?

```csharp
string Level(int score) => score switch
{
    >= 50 => "Pass",
    >= 80 => "Good",
    _     => "Fail",
};
Console.WriteLine(Level(90));
```

## Choices
- [ ] `Good` :: 90 cũng khớp dòng đầu tiên, và dòng khớp đầu tiên thắng.
- [ ] `Pass` :: Đó sẽ là kết quả nếu thứ tự này được chấp nhận, nhưng trình biên dịch nhận ra vấn đề.
- [x] Không in gì: code không biên dịch được :: Đúng. Mọi số từ 80 trở lên đã được dòng đầu xử lý, nên trình biên dịch báo có trường hợp không bao giờ tới được.

## Answer
Trình biên dịch thấy rằng `>= 80` không bao giờ tới lượt, vì `>= 50` đã xử lý hết các giá trị đó trước, và nó báo lỗi CS8510. Hãy đặt trường hợp đặc biệt hơn lên trước: `>= 80`, rồi `>= 50`, rồi `_`. Trình biên dịch chỉ phát hiện được khi một pattern bao trùm hoàn toàn pattern khác. Khi các pattern chỉ chồng lấn một phần, như một quy tắc theo tổng tiền và một quy tắc theo thành phố, bạn phải tự chọn thứ tự.

## Key points
- Dòng khớp đầu tiên thắng
- Trường hợp bị bao trùm hoàn toàn là lỗi biên dịch
- Trường hợp đặc biệt đặt trước
- Các quy tắc chồng lấn không được phát hiện

## Why it matters
Cho thấy trình biên dịch giúp được đến đâu, và không giúp được ở đâu.

# Question: recd-with
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Sau đoạn code này, `original.Tags` cũng chứa "sale". Vì sao, và làm sao để ngăn điều đó?

```csharp
public record Product(string Name, List<string> Tags);

var copy = original with { Name = "New name" };
copy.Tags.Add("sale");
```

## Answer
`with` tạo bản sao nông. Nó sao chép từng property, và với `Tags` thì đó là tham chiếu, nên cả hai record trỏ đến cùng một list, và thêm qua cái này sẽ thấy ở cái kia. Property là `init`, nhưng điều đó chỉ ngăn tôi gán một list khác, không ngăn việc thay đổi nội dung. Tôi có thể tạo list mới trong bản sao: `original with { Name = "New name", Tags = [..original.Tags, "sale"] }`. Tốt hơn nữa, tôi khai báo property là `IReadOnlyList<string>` hoặc `ImmutableArray<string>`, để không ai lỡ tay gọi `Add`.

## Key points
- with sao chép tham chiếu, không sao chép object phía sau
- init bảo vệ property, không bảo vệ nội dung list
- Tạo list mới cho bản sao
- Ưu tiên kiểu chỉ đọc hoặc bất biến

## Why it matters
Kết hợp record với sự khác nhau giữa giá trị và tham chiếu.
