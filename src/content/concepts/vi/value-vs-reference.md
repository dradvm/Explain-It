---
summary: Một biến chứa chính dữ liệu hay chứa con trỏ tới dữ liệu nằm ở nơi khác, và vì sao điều đó quyết định phép gán và lời gọi method làm gì.
---

# Lesson

Mỗi biến là một ô nhớ nhỏ. Câu hỏi là thứ gì nằm trong ô đó.

- **Kiểu giá trị (value type)** lưu chính dữ liệu trong ô. Trong C#: `int`, `double`, `bool`, `char`, `DateTime`, và mọi `struct` và `enum`.
- **Kiểu tham chiếu (reference type)** lưu một *tham chiếu*, tức địa chỉ của một object nằm trên managed heap. Trong C#: mọi `class`, `string`, mảng, delegate và `record` (trừ khi khai báo `record struct`).

### Phép gán sao chép nội dung ô

Phép gán luôn sao chép thứ nằm trong ô. Với kiểu giá trị đó là dữ liệu; với kiểu tham chiếu đó là địa chỉ, nên hai biến cùng trỏ tới một object.

```csharp
struct PointS { public int X; }
class  PointC { public int X; }

var a = new PointS { X = 1 };
var b = a;      // sao chép dữ liệu
b.X = 99;
Console.WriteLine(a.X); // 1

var c = new PointC { X = 1 };
var d = c;      // sao chép tham chiếu
d.X = 99;
Console.WriteLine(c.X); // 99: c và d là cùng một object
```

### Truyền vào method cũng là phép gán

Đối số mặc định được truyền **theo giá trị**: method nhận một bản sao của ô. Với kiểu tham chiếu, bản sao là một địa chỉ, nên method có thể thay đổi object mà nơi gọi thấy, nhưng không thể khiến biến của nơi gọi trỏ tới object khác. Việc đó cần `ref`.

```csharp
void Rename(Person p) { p.Name = "Lan"; }   // nơi gọi thấy thay đổi
void Replace(Person p) { p = new Person(); } // nơi gọi không thấy
```

### "Stack và heap" nằm ở đâu

Bạn sẽ nghe "kiểu giá trị nằm trên stack". Đó là cách nói đơn giản hoá: một biến cục bộ kiểu giá trị thường nằm trên stack, nhưng một trường `int` bên trong class nằm trên heap cùng object của nó. Hãy giải thích khác biệt theo **ngữ nghĩa sao chép** trước, rồi mới nhắc tới vị trí bộ nhớ.

`string` là kiểu tham chiếu nhưng *hành xử* như giá trị vì nó bất biến: mọi "thay đổi" đều tạo ra string mới.

# Common mistakes

- Nói "kiểu tham chiếu được truyền theo tham chiếu". Chúng được truyền theo giá trị; giá trị đó là một tham chiếu.
- Khẳng định kiểu giá trị luôn nằm trên stack.
- Quên rằng sao chép một list chỉ sao chép tham chiếu, nên hai biến dùng chung một list.
- Coi `string` là kiểu giá trị vì `==` so sánh nội dung.

# In practice

Điều này quan trọng mỗi khi bạn đưa một object cho code khác. Một method "chỉ đọc" một `List<T>` vẫn có thể thêm phần tử vào nó. Khi cần cô lập, hãy sao chép dữ liệu (xem shallow và deep copy) hoặc để lộ một view chỉ đọc như `IReadOnlyList<T>`. Dữ liệu nhỏ, bất biến như toạ độ hay số tiền là ứng viên tốt cho `struct` hoặc `record struct`.

# Question: vr-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa kiểu giá trị và kiểu tham chiếu là gì? Cho một ví dụ mỗi loại trong C#.

## Answer
Kiểu giá trị chứa trực tiếp dữ liệu, nên gán nó hoặc truyền nó vào method sẽ sao chép dữ liệu. `int` và mọi `struct` là kiểu giá trị. Kiểu tham chiếu chứa một tham chiếu tới object trên heap, nên gán nó sẽ sao chép tham chiếu và cả hai biến trỏ tới cùng một object. Mọi `class`, như `List<int>`, là kiểu tham chiếu. Hệ quả thực tế: thay đổi một object qua một biến sẽ thấy được qua mọi biến khác tham chiếu tới nó, trong khi thay đổi một bản sao kiểu giá trị chỉ ảnh hưởng bản sao đó.

## Key points
- Kiểu giá trị lưu dữ liệu; kiểu tham chiếu lưu tham chiếu tới object
- Phép gán sao chép dữ liệu so với sao chép tham chiếu
- Ví dụ đúng: `int`/`struct` so với `class`/`List<T>`
- Nêu hệ quả: thay đổi được chia sẻ qua tham chiếu

## Mistakes
- Chỉ định nghĩa là "stack và heap" mà không giải thích hành vi sao chép

## Why it matters
Phần lớn lỗi "sao dữ liệu của mình lại thay đổi?" đến từ việc không biết phép gán sao chép cái gì.

# Question: vr-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
Đoạn này in ra gì?

```csharp
var scores = new List<int> { 1, 2 };
var copy = scores;
copy.Add(3);
Console.WriteLine(scores.Count);
```

## Choices
- [ ] `2` :: Điều đó chỉ đúng nếu `copy` là một list độc lập, nhưng phép gán chỉ sao chép tham chiếu.
- [x] `3` :: `copy` và `scores` tham chiếu cùng một list, nên `Add` qua bên nào cũng thấy được qua cả hai.
- [ ] Lỗi biên dịch :: Code hợp lệ.

## Answer
Nó in ra `3`. `List<int>` là kiểu tham chiếu, nên `var copy = scores;` sao chép tham chiếu, không phải list. Chỉ có một list với hai tên.

## Key points
- `List<T>` là kiểu tham chiếu
- Phép gán sao chép tham chiếu, không phải list

## Why it matters
Người phỏng vấn dùng câu này để kiểm tra bạn có lần theo được state dùng chung không, gốc rễ của nhiều lỗi thực tế.

# Question: vr-method-param
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`Person` là một class có property `Name`. Đoạn này in ra gì?

```csharp
void Update(Person p)
{
    p.Name = "Minh";
    p = new Person { Name = "An" };
}

var person = new Person { Name = "Lan" };
Update(person);
Console.WriteLine(person.Name);
```

## Choices
- [ ] `Lan` :: Dòng đầu tiên của `Update` thay đổi object mà nơi gọi cũng tham chiếu tới.
- [x] `Minh` :: `p.Name = "Minh"` thay đổi object dùng chung; `p = new ...` chỉ trỏ lại bản sao tham chiếu riêng của method.
- [ ] `An` :: Điều đó cần `ref Person p`, cho phép method thay thế tham chiếu của nơi gọi.

## Answer
Nó in ra `Minh`. Method nhận một bản sao của tham chiếu. Qua đó, nó sửa object của nơi gọi. Sau đó nó trỏ bản sao cục bộ tới một object mới, điều mà nơi gọi không bao giờ thấy. Để thay thế object của nơi gọi, bạn cần `ref`.

## Key points
- Đối số được truyền theo giá trị; giá trị ở đây là một tham chiếu
- Thay đổi qua tham chiếu thì nơi gọi thấy được
- Gán lại tham số thì không thấy được nếu không có `ref`

## Mistakes
- Trả lời `An` vì "object được truyền theo tham chiếu"

## Why it matters
Câu này phân biệt người thuộc lòng "class truyền theo tham chiếu" với người thực sự hiểu.

# Question: vr-struct-choice
intent: Comparison
format: OpenEnded
difficulty: 3
parent: vr-method-param

## Prompt
Bạn đang mô hình hoá kiểu `Money` gồm số tiền và đơn vị tiền tệ. Bạn sẽ làm nó là `class` hay `struct` (hoặc `record struct`)? Giải thích lựa chọn.

## Answer
Tôi sẽ làm nó là `readonly record struct` bất biến. Tiền nhỏ, không có định danh riêng (hai giá trị `100 VND` có thể thay thế cho nhau), và không bao giờ nên bị thay đổi tại chỗ: cộng tiền nên tạo ra giá trị mới. Ngữ nghĩa giá trị phù hợp chính xác với điều đó: phép gán sao chép, so sánh bằng so sánh nội dung, và không có nguy cơ hai phần code dùng chung rồi cùng sửa một instance. Tôi sẽ chọn class nếu kiểu đó lớn, cần kế thừa, hoặc đại diện cho thứ có định danh, như một `Account`.

## Key points
- Nhỏ và không có định danh gợi ý ngữ nghĩa giá trị
- Tính bất biến ngăn lỗi cùng sửa dữ liệu dùng chung
- So sánh theo giá trị là điều bạn muốn với tiền
- Nêu khi nào class là lựa chọn tốt hơn

## Why it matters
Chọn giữa ngữ nghĩa giá trị và tham chiếu là một quyết định thiết kế, không phải kiến thức vụn vặt; câu này cho thấy bạn đưa ra quyết định đó có chủ đích.
