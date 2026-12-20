---
summary: Với class, == thường kiểm tra hai biến có trỏ tới cùng một object không, còn Equals có thể được override để so sánh nội dung. String và record so sánh theo giá trị, đó là lý do hành vi có vẻ không nhất quán.
---

# Lesson

C# có hai kiểu so sánh bằng:

- **So sánh tham chiếu (reference equality):** hai biến này có trỏ tới *cùng một object* không?
- **So sánh giá trị (value equality):** chúng có chứa *cùng dữ liệu* không?

### Mặc định

| Kiểu | `==` mặc định | `Equals` mặc định |
|---|---|---|
| Class | So sánh tham chiếu | So sánh tham chiếu |
| Struct | Không có trừ khi khai báo | So sánh mọi trường |
| `string` | Giá trị (đã overload) | Giá trị |
| `record` | Giá trị (được sinh ra) | Giá trị (được sinh ra) |

```csharp
var a = new Person { Name = "Lan" };
var b = new Person { Name = "Lan" };
Console.WriteLine(a == b);        // False: hai object khác nhau
Console.WriteLine(a.Equals(b));   // False: Person không override Equals

public record Money(decimal Amount, string Currency);
Console.WriteLine(new Money(10, "VND") == new Money(10, "VND")); // True
```

### Tự override so sánh bằng

Nếu một class nên so sánh theo giá trị, hãy override `Equals` **và** `GetHashCode` cùng nhau (và thường cả `==` và `!=`). Nếu các object bằng nhau trả về hash code khác nhau, `Dictionary` và `HashSet` sẽ không tìm thấy chúng.

### `==` được chọn lúc biên dịch

`==` là toán tử được xác định từ kiểu **được khai báo**; `Equals` là virtual và chạy phần override của object thực tế. So sánh hai string qua biến kiểu `object` và bạn nhận được so sánh tham chiếu từ `==`:

```csharp
object x = "lan";
object y = new string("lan".ToCharArray());
Console.WriteLine(x == y);        // False: == của object so sánh tham chiếu
Console.WriteLine(x.Equals(y));   // True: Equals của string được chạy
```

# Common mistakes

- Giả định `==` so sánh nội dung với mọi class.
- Override `Equals` mà không override `GetHashCode`.
- So sánh string qua biến `object` và nhận được so sánh tham chiếu.
- Dùng `==` với kết quả số thực đáng lẽ phải so sánh với sai số cho phép.

# In practice

Dùng record cho các kiểu dữ liệu nhỏ nên so sánh theo giá trị (DTO, tiền, toạ độ). Với entity có định danh, như `Customer` có `Id`, hãy so sánh theo `Id`. Dùng `string.Equals(a, b, StringComparison.OrdinalIgnoreCase)` khi không cần phân biệt hoa thường.

# Question: eq-explain
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Khác biệt giữa `==` và `Equals` trong C# là gì?

## Answer
Với class, cả hai mặc định là so sánh tham chiếu: chúng kiểm tra hai biến có trỏ tới cùng một object không. Khác biệt nằm ở cách tuỳ biến và cách được chọn. `Equals` là method virtual, nên một kiểu có thể override nó để so sánh nội dung, và phần override chạy dựa trên kiểu thực tế lúc chạy của object. `==` là toán tử được xác định lúc biên dịch từ kiểu được khai báo, và một kiểu có thể overload nó. `string` và record so sánh theo giá trị với cả hai, đó là lý do hai object string khác nhau có cùng nội dung lại `==`. Nhưng nếu các string đó có kiểu khai báo là `object`, `==` dùng so sánh tham chiếu trong khi `Equals` vẫn so sánh nội dung. Khi override `Equals`, bạn cũng phải override `GetHashCode`.

## Key points
- Cả hai mặc định so sánh tham chiếu với class
- `Equals` là virtual, được chọn lúc chạy
- `==` là toán tử, được chọn lúc biên dịch
- String và record so sánh theo giá trị
- Override `GetHashCode` cùng với `Equals`

## Why it matters
Một câu hỏi .NET được ưa thích, kiểm tra nhiều khái niệm cùng lúc.

# Question: eq-record
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
Đoạn này in ra gì?

```csharp
public record Point(int X, int Y);
public class Spot { public int X; public int Y; }

Console.WriteLine(new Point(1, 2) == new Point(1, 2));
Console.WriteLine(new Spot { X = 1, Y = 2 } == new Spot { X = 1, Y = 2 });
```

## Choices
- [ ] `True` rồi `True` :: Class thường so sánh tham chiếu với `==`.
- [x] `True` rồi `False` :: Record sinh ra so sánh giá trị; class dùng so sánh tham chiếu, và đây là hai object.
- [ ] `False` rồi `False` :: Record so sánh giá trị các property.

## Answer
`True` rồi `False`. Record sinh ra `Equals`, `GetHashCode` và `==` so sánh giá trị các property, nên hai instance `Point(1, 2)` bằng nhau. `Spot` là class thường, nên `==` so sánh tham chiếu, và hai object được tạo riêng thì không bằng nhau.

## Key points
- Record có so sánh giá trị
- Class mặc định so sánh tham chiếu

## Why it matters
Cho thấy bạn biết khi nào nên chọn record.
