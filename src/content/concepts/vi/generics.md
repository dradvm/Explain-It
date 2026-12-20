---
summary: Generic cho phép bạn viết một class hay method một lần và dùng với bất kỳ kiểu nào mà vẫn giữ trọn an toàn kiểu. List<T> dùng được cho cả int lẫn khách hàng, không cần ép kiểu và không boxing.
---

# Lesson

Trước khi có generic, một collection tái sử dụng được lưu mọi thứ dưới dạng `object`:

```csharp
var list = new ArrayList();
list.Add(42);
list.Add("oops");              // biên dịch được: gì cũng nhận
int n = (int)list[1];          // InvalidCastException lúc chạy
```

Generic đặt một **tham số kiểu (type parameter)** vào định nghĩa, được điền khi bạn sử dụng:

```csharp
var numbers = new List<int>();
numbers.Add("oops");           // lỗi biên dịch
int n = numbers[0];            // không cần ép kiểu
```

### Vì sao chúng quan trọng

- **An toàn kiểu:** lỗi bị trình biên dịch bắt, không phải lúc chạy.
- **Không ép kiểu:** trình biên dịch biết kiểu phần tử.
- **Không boxing:** `List<int>` lưu trực tiếp các int. Lưu một `int` dưới dạng `object` sẽ **boxing** nó (bọc trong một object trên heap), tốn bộ nhớ và thời gian.
- **Tái sử dụng:** một implementation cho mọi kiểu.

### Tự viết generic

```csharp
public record Result<T>(bool Success, T? Value, string? Error)
{
    public static Result<T> Ok(T value) => new(true, value, null);
    public static Result<T> Fail(string error) => new(false, default, error);
}

static T Max<T>(T a, T b) where T : IComparable<T> =>
    a.CompareTo(b) >= 0 ? a : b;
```

### Ràng buộc (constraint)

Mệnh đề `where` giới hạn những kiểu được phép, nhờ đó bạn dùng được các thành viên của chúng:

- `where T : IComparable<T>`: T so sánh được.
- `where T : class` / `where T : struct`: chỉ kiểu tham chiếu hoặc kiểu giá trị.
- `where T : new()`: T có constructor không tham số.
- `where T : BaseEntity`: T dẫn xuất từ một class cơ sở.

# Common mistakes

- Dùng `object` hoặc `ArrayList` thay vì collection generic.
- Biến thứ gì đó thành generic dù nó chỉ bao giờ dùng với một kiểu.
- Quên ràng buộc rồi không gọi được thành viên mình cần.

# In practice

Bạn dùng generic liên tục: `List<T>`, `Dictionary<TKey, TValue>`, `Task<T>`, `IEnumerable<T>`, `ILogger<T>`, `DbSet<T>`. Bạn tự viết chủ yếu cho các khuôn nhỏ tái sử dụng được như `Result<T>` hay `PagedList<T>`.

# Question: gen-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Generic trong C# là gì, và chúng giải quyết vấn đề gì so với dùng `object`?

## Answer
Generic cho phép định nghĩa class, interface và method với một tham số kiểu, như `List<T>`, được chỉ định khi sử dụng, như `List<int>` hay `List<Customer>`. So với lưu mọi thứ dưới dạng `object`, generic cho an toàn kiểu, vì trình biên dịch từ chối thêm sai kiểu thay vì lỗi ép kiểu lúc chạy; chúng loại bỏ việc ép kiểu; và chúng tránh boxing cho kiểu giá trị, vì `List<int>` lưu trực tiếp các int thay vì bọc từng cái trong một object trên heap. Bạn viết logic một lần và tái sử dụng an toàn cho mọi kiểu, có thể giới hạn các kiểu được phép bằng ràng buộc như `where T : IComparable<T>`.

## Key points
- Tham số kiểu được điền khi sử dụng
- An toàn kiểu lúc biên dịch
- Không ép kiểu
- Không boxing với kiểu giá trị
- Nhắc tới ràng buộc

## Why it matters
Generic có ở khắp nơi trong .NET; người phỏng vấn kiểm tra bạn có biết vì sao không.

# Question: gen-constraint
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
Đoạn này không biên dịch được vì `x.CompareTo(max)`: `static T Largest<T>(List<T> items) { var max = items[0]; foreach (var x in items) if (x.CompareTo(max) > 0) max = x; return max; }`. Cách nào sửa được?

## Choices
- [ ] Ép từng phần tử sang `int` :: Như vậy sẽ hỏng với mọi kiểu khác.
- [x] Thêm ràng buộc `where T : IComparable<T>` :: Khi đó trình biên dịch biết mọi T đều có `CompareTo`.
- [ ] Đổi `T` thành `object` :: `object` cũng không có `CompareTo`, và bạn mất an toàn kiểu.

## Answer
Thêm `where T : IComparable<T>`. Không có ràng buộc, trình biên dịch chỉ biết `T` là một kiểu nào đó, nên không thể gọi `CompareTo`. Ràng buộc đảm bảo mọi `T` dùng với method đều có khả năng so sánh.

## Key points
- T không ràng buộc chỉ có các thành viên của `object`
- Ràng buộc mở khoá các thành viên

## Why it matters
Cho thấy bạn hiểu trình biên dịch biết gì về một tham số kiểu.
