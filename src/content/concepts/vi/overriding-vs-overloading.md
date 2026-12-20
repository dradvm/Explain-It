---
summary: Overloading là nhiều method cùng tên khác tham số, được chọn lúc biên dịch. Overriding thay thế method của class cha, được chọn lúc chạy theo kiểu thực tế của object.
---

# Lesson

Đa hình nghĩa là một lời gọi có thể dẫn tới hành vi khác nhau. C# cho bạn hai cơ chế rất khác nhau, và người phỏng vấn thích kiểm tra xem bạn có phân biệt được không.

### Overloading: cùng tên, khác tham số

```csharp
public class Logger
{
    public void Log(string message) { /* ... */ }
    public void Log(string message, Exception ex) { /* ... */ }
    public void Log(int code) { /* ... */ }
}
```

Trình biên dịch chọn overload dựa trên **kiểu được khai báo của các đối số**, lúc biên dịch. Chỉ riêng kiểu trả về không thể phân biệt các overload.

### Overriding: cùng chữ ký, được thay thế ở class con

```csharp
public class Shape
{
    public virtual double Area() => 0;
}

public class Circle : Shape
{
    public double Radius { get; init; }
    public override double Area() => Math.PI * Radius * Radius;
}

Shape s = new Circle { Radius = 2 };
Console.WriteLine(s.Area()); // 12.56..., phiên bản của Circle
```

Method ở class cha phải là `virtual` (hoặc `abstract`) và class con dùng `override`. Method được chạy được chọn **lúc chạy** theo kiểu thực tế của object, không phải kiểu khai báo của biến. Đây là điều cho phép code làm việc với một `Shape` mà không cần biết đó là hình gì.

### `new` không phải `override`

Đánh dấu method là `new` sẽ *che* method của class cha thay vì override nó. Khi đó kiểu khai báo quyết định: gọi qua biến `Shape` sẽ chạy phiên bản của class cha. Điều này hiếm khi là thứ bạn muốn.

| | Overloading | Overriding |
|---|---|---|
| Ở đâu | Cùng class (hoặc kế thừa) | Class con thay thế class cha |
| Chữ ký | Khác tham số | Giống hệt |
| Quyết định | Lúc biên dịch | Lúc chạy |
| Từ khoá | không có | `virtual` / `abstract` + `override` |

# Common mistakes

- Nói các overload có thể chỉ khác nhau ở kiểu trả về.
- Quên method ở class cha phải là `virtual` hoặc `abstract`.
- Nhầm `new` (che) với `override`.
- Nhầm cái nào được quyết định lúc chạy.

# In practice

Overriding là cách framework cho bạn gắn hành vi vào: bạn override `ToString`, `Equals`, hoặc một method của class cơ sở ASP.NET Core, và framework gọi phiên bản của bạn qua tham chiếu kiểu cha. Overloading chủ yếu là tiện lợi cho nơi gọi, như `Log(message)` và `Log(message, ex)`.

# Question: ovo-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Giải thích khác biệt giữa method overloading và method overriding.

## Answer
Overloading nghĩa là nhiều method dùng chung tên nhưng có danh sách tham số khác nhau, như `Log(string)` và `Log(string, Exception)`. Trình biên dịch chọn gọi method nào lúc biên dịch, dựa trên kiểu đối số. Overriding nghĩa là class con cung cấp implementation riêng cho một method `virtual` hoặc `abstract` của class cha, với cùng chữ ký. Implementation nào chạy được quyết định lúc chạy theo kiểu thực tế của object, đó là điều cho phép code làm việc qua tham chiếu kiểu cha. Vậy overloading là tiện ích lúc biên dịch, overriding là đa hình lúc chạy.

## Key points
- Overloading: cùng tên, khác tham số
- Overriding: class con thay thế method virtual/abstract, cùng chữ ký
- Chọn lúc biên dịch so với lúc chạy
- Overriding cho phép làm việc qua kiểu cha

## Why it matters
Câu mở đầu rất phổ biến; phân biệt lúc biên dịch và lúc chạy là điều người phỏng vấn lắng nghe.

# Question: ovo-predict-new
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Đoạn này in ra gì?

```csharp
class Animal { public virtual string Speak() => "..."; }
class Dog : Animal { public override string Speak() => "Woof"; }
class Cat : Animal { public new string Speak() => "Meow"; }

Animal a = new Dog();
Animal b = new Cat();
Console.WriteLine(a.Speak() + " " + b.Speak());
```

## Choices
- [ ] `Woof Meow` :: `Cat` dùng `new`, chỉ che chứ không override, nên phiên bản của class cha chạy khi gọi qua biến `Animal`.
- [x] `Woof ...` :: `Dog` override, nên dispatch lúc chạy chọn `Woof`. `Cat` che bằng `new`, nên qua tham chiếu `Animal` thì method của class cha chạy.
- [ ] `... ...` :: `Dog.Speak` là override thật, nên nó chạy kể cả qua biến `Animal`.

## Answer
Nó in ra `Woof ...`. `Dog.Speak` override method virtual, nên lời gọi được dispatch theo kiểu object thực tế. `Cat.Speak` được đánh dấu `new`, chỉ che method của class cha; lời gọi qua biến khai báo là `Animal` vẫn dùng `Animal.Speak`.

## Key points
- `override` được chọn theo kiểu lúc chạy
- `new` che; kiểu khai báo quyết định

## Why it matters
Kiểm tra bạn biết điều gì khiến dispatch trở nên động, không chỉ biết từ "đa hình".

# Question: ovo-overload-resolution
intent: CodeAnalysis
format: PredictOutput
difficulty: 3
parent: ovo-predict-new

## Prompt
Đoạn này in ra gì?

```csharp
void Describe(object o) => Console.WriteLine("object");
void Describe(string s) => Console.WriteLine("string");

object value = "hello";
Describe(value);
```

## Choices
- [x] `object` :: Overload được chọn lúc biên dịch theo kiểu khai báo, và `value` được khai báo là `object`.
- [ ] `string` :: Điều đó đòi hỏi chọn theo kiểu lúc chạy, vốn là việc của overriding, không phải overloading.
- [ ] Nó không biên dịch được :: Cả hai overload đều hợp lệ và `object` khớp chính xác.

## Answer
Nó in ra `object`. Việc chọn overload diễn ra lúc biên dịch và dùng kiểu khai báo của đối số, `object`, dù giá trị lúc chạy là một string. Kiểu lúc chạy chỉ quan trọng với method virtual được override.

## Key points
- Chọn overload dùng kiểu khai báo (tĩnh)
- Kiểu lúc chạy chỉ dùng cho virtual dispatch

## Why it matters
Một câu hỏi tiếp theo sắc sảo chứng minh bạn hiểu *vì sao* hai cơ chế khác nhau.
