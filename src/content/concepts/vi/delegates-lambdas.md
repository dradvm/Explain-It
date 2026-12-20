---
summary: Delegate là tham chiếu an toàn kiểu tới một method, cho phép truyền hành vi đi như dữ liệu. Lambda là cách viết ngắn gọn cho delegate, còn event là delegate kèm quy tắc publish/subscribe.
---

# Lesson

**Delegate** là một biến chứa method. Nó cho phép bạn truyền hành vi làm tham số, trả về, hoặc lưu lại.

```csharp
Func<int, int, int> add = (a, b) => a + b;          // nhận hai int, trả về int
Action<string> log = msg => Console.WriteLine(msg); // nhận một string, không trả về gì
Console.WriteLine(add(2, 3)); // 5
```

### Các kiểu delegate có sẵn

- `Func<T1, ..., TResult>`: trả về một giá trị. Tham số kiểu cuối cùng là kiểu trả về.
- `Action<T1, ...>`: trả về `void`.
- `Predicate<T>`: trả về `bool` (ngày nay `Func<T, bool>` phổ biến hơn).

### Lambda

`x => x * 2` là một **biểu thức lambda**: một method ẩn danh viết inline. LINQ được xây trên chúng:

```csharp
var adults = people.Where(p => p.Age >= 18).Select(p => p.Name);
```

`Where` nhận một `Func<Person, bool>`; lambda là hành vi bạn truyền vào.

### Closure

Lambda có thể **bắt (capture)** các biến từ phạm vi bao quanh. Nó bắt chính biến đó, không phải bản sao giá trị hiện tại:

```csharp
int threshold = 10;
Func<int, bool> isBig = n => n > threshold;
threshold = 100;
Console.WriteLine(isBig(50)); // False: nó thấy threshold đã được cập nhật
```

### Event

**Event** là một trường delegate có giới hạn: code bên ngoài chỉ có thể đăng ký (`+=`) và huỷ đăng ký (`-=`); chỉ class sở hữu mới kích hoạt được nó. Đó là mẫu publish/subscribe.

```csharp
public class Thermostat
{
    public event EventHandler<double>? TemperatureChanged;
    public void Update(double t) => TemperatureChanged?.Invoke(this, t);
}

thermostat.TemperatureChanged += (sender, t) => Console.WriteLine($"Now {t}°C");
```

Quên huỷ đăng ký khiến bên đăng ký sống lâu như bên phát: một kiểu rò rỉ bộ nhớ phổ biến.

# Common mistakes

- Nhầm `Func` và `Action` (cái nào trả về giá trị).
- Ngạc nhiên khi closure thấy được thay đổi sau này của biến đã bắt.
- Kích hoạt event mà không dùng `?.Invoke` khi chưa ai đăng ký.
- Không bao giờ huỷ đăng ký khỏi các bên phát sống lâu.

# In practice

Bạn dùng delegate thông qua lambda suốt: LINQ, sắp xếp với hàm so sánh, minimal API và middleware của ASP.NET Core (`app.Use(async (ctx, next) => ...)`), và callback. Event xuất hiện trong các framework giao diện và thông báo trong cùng process.

# Question: del-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Delegate trong C# là gì? `Func`, `Action` và biểu thức lambda liên quan đến nó thế nào?

## Answer
Delegate là tham chiếu an toàn kiểu tới một method: một biến có thể chứa method với một chữ ký cụ thể, nên hành vi có thể được truyền làm tham số, lưu lại hoặc trả về. `Func` và `Action` là các kiểu delegate generic có sẵn: `Func<..., TResult>` trả về một giá trị, với tham số kiểu cuối là kiểu trả về, còn `Action<...>` không trả về gì. Biểu thức lambda như `x => x * 2` là cách viết ngắn gọn một method ẩn danh có thể gán cho delegate. LINQ là ví dụ tốt: `Where` nhận một `Func<T, bool>`, và ta truyền một lambda làm bộ lọc.

## Key points
- Delegate là tham chiếu method an toàn kiểu
- `Func` trả về giá trị, `Action` thì không
- Lambda là method ẩn danh viết ngắn gọn
- Ví dụ thực tế như LINQ

## Why it matters
Delegate là nền tảng của LINQ, event và middleware của ASP.NET Core.

# Question: del-closure
intent: CodeAnalysis
format: PredictOutput
difficulty: 3
parent: del-explain

## Prompt
Đoạn này in ra gì?

```csharp
var actions = new List<Action>();
int i = 0;
while (i < 3)
{
    actions.Add(() => Console.Write(i));
    i++;
}
foreach (var a in actions) a();
```

## Choices
- [ ] `012` :: Điều đó chỉ xảy ra nếu mỗi lambda bắt một bản sao giá trị tại thời điểm nó được tạo.
- [x] `333` :: Cả ba lambda cùng bắt một biến `i`, và lúc chúng chạy thì `i` là 3.
- [ ] `000` :: Các lambda chạy sau vòng lặp, khi `i` đã thay đổi.

## Answer
Nó in ra `333`. Lambda bắt biến, không phải giá trị tại lúc tạo. Cả ba lambda dùng chung một biến `i`, và khi chúng chạy thì vòng lặp đã kết thúc và `i` là 3. Sao chép vào một biến khai báo bên trong thân vòng lặp, như `int copy = i;`, rồi bắt `copy` sẽ cho ra `012`.

## Key points
- Closure bắt biến, không phải giá trị
- Mọi lambda dùng chung một `i`
- Sửa: sao chép vào biến cục bộ trong vòng lặp

## Why it matters
Một câu hỏi mẹo kinh điển bộc lộ hiểu biết thật về closure.
