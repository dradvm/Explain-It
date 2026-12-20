---
summary: Shallow copy nhân bản object bên ngoài nhưng dùng chung mọi thứ nó tham chiếu. Deep copy nhân bản toàn bộ đồ thị object, nên không có gì dùng chung.
---

# Lesson

Sao chép một object đặt ra một câu hỏi: điều gì xảy ra với các object mà *nó* trỏ tới?

- **Shallow copy** (sao chép nông) tạo một object bên ngoài mới và sao chép từng trường. Trường kiểu giá trị được sao chép; trường kiểu tham chiếu chỉ sao chép tham chiếu, nên bản sao và bản gốc **dùng chung** các object bên trong.
- **Deep copy** (sao chép sâu) còn sao chép mọi object được tham chiếu, một cách đệ quy, nên hai bên hoàn toàn độc lập.

```csharp
public class Order
{
    public string Customer { get; set; } = "";
    public List<string> Items { get; set; } = new();

    public Order ShallowCopy() => (Order)MemberwiseClone();

    public Order DeepCopy() => new Order
    {
        Customer = Customer,            // string là bất biến, dùng chung an toàn
        Items = new List<string>(Items) // một list mới với cùng các phần tử
    };
}

var original = new Order { Customer = "Lan", Items = { "pen" } };
var shallow = original.ShallowCopy();
shallow.Items.Add("book");
Console.WriteLine(original.Items.Count); // 2: list được dùng chung
```

### Các cách sao chép phổ biến

- `MemberwiseClone()`, `list.ToList()`, `new List<T>(other)`, biểu thức `with` của record: đều là **nông**. `new List<Order>(orders)` cho một list mới chứa *cùng* các object `Order`.
- Deep copy được viết tay (copy constructor hoặc method `DeepCopy`), hoặc làm bằng cách serialize rồi deserialize, đơn giản nhưng chậm và mất những thứ như state private.

### Tính bất biến loại bỏ vấn đề

Nếu các object bên trong không bao giờ thay đổi được, dùng chung chúng là vô hại. Đó là lý do trường `string` ổn trong shallow copy, và vì sao kiểu bất biến giúp sao chép rẻ.

# Common mistakes

- Giả định `ToList()` hay biểu thức `with` của record sao chép cả object lồng bên trong.
- Deep copy mọi thứ "cho chắc", lãng phí bộ nhớ và thời gian khi object bên trong là bất biến.
- Quên rằng một list object đã sao chép vẫn trỏ tới cùng các object.

# In practice

Bạn cần một bản sao thật khi đưa dữ liệu cho code có thể thay đổi nó, hoặc khi giữ một "bản gốc" để so sánh, như tính năng undo hay form có nút Huỷ. Trong React, cùng ý tưởng đó xuất hiện dưới dạng "không bao giờ thay đổi trực tiếp state": bạn tạo mảng hoặc object mới, và chỉ những phần thay đổi mới cần là mới.

# Question: sdc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa shallow copy và deep copy là gì?

## Answer
Shallow copy tạo một object mới và sao chép từng trường một. Trường kiểu giá trị được nhân đôi, nhưng trường kiểu tham chiếu chỉ sao chép tham chiếu, nên bản sao và bản gốc dùng chung các object bên trong: thay đổi một list dùng chung qua bên này sẽ thấy được qua bên kia. Deep copy còn sao chép mọi object mà bản gốc tham chiếu, một cách đệ quy, nên hai bên hoàn toàn độc lập. Trong C#, `MemberwiseClone`, `ToList()` và biểu thức `with` của record là nông; deep copy thường được viết tay. Nếu object bên trong là bất biến, shallow copy là đủ.

## Key points
- Nông: object bên ngoài mới, tham chiếu bên trong dùng chung
- Sâu: toàn bộ đồ thị object được sao chép
- Ví dụ một thứ nông trong C# (`MemberwiseClone`, `ToList`, `with`)
- Tính bất biến giúp dùng chung an toàn

## Why it matters
Nó kiểm tra bạn có dự đoán được khi nào một thay đổi sẽ lan sang phần khác của chương trình không.

# Question: sdc-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`Person` là một class có `Name` gán được. Đoạn này in ra gì?

```csharp
var team = new List<Person> { new Person { Name = "Lan" } };
var copy = team.ToList();
copy[0].Name = "Minh";
copy.Add(new Person { Name = "An" });
Console.WriteLine($"{team.Count} {team[0].Name}");
```

## Choices
- [ ] `1 Lan` :: `ToList()` tạo một list mới, nhưng `Person` bên trong vẫn là cùng một object.
- [x] `1 Minh` :: Hai list tách biệt, nên `Add` không ảnh hưởng `team`, nhưng cả hai list chứa cùng một `Person`, nên việc đổi tên được dùng chung.
- [ ] `2 Minh` :: Thêm vào `copy` không thay đổi `team`; chúng là hai list khác nhau.

## Answer
Nó in ra `1 Minh`. `ToList()` là shallow copy: một list mới chứa cùng các tham chiếu. Thêm vào list mới không đụng tới bản gốc, nhưng đổi tên `Person` dùng chung thì thấy được qua cả hai.

## Key points
- `ToList()` tạo một list mới
- Các phần tử là tham chiếu dùng chung

## Why it matters
Một lỗi thực tế: "Mình đã sao chép list rồi, sao bản gốc vẫn thay đổi?"

# Question: sdc-undo
intent: Design
format: OpenEnded
difficulty: 3
parent: sdc-predict

## Prompt
Một form sửa `Order` (tên khách hàng cộng danh sách các dòng hàng) phải hỗ trợ nút Huỷ, khôi phục giá trị ban đầu. Bạn sẽ triển khai điều đó an toàn thế nào?

## Answer
Form phải sửa trên một bản sao không dùng chung thứ gì có thể thay đổi với bản gốc, nếu không thay đổi ở các dòng hàng sẽ lan sang bản gốc và Huỷ không khôi phục được. Tôi sẽ cho `Order` và `LineItem` các method sao chép tạo list mới và object dòng hàng mới (deep copy các phần có thể thay đổi), sửa trên bản sao, và khi Lưu thì thay bản gốc bằng nó; khi Huỷ tôi chỉ việc bỏ bản sao. Một phương án tránh logic sao chép là biến `Order` và `LineItem` thành record bất biến: mọi chỉnh sửa tạo ra giá trị mới, nên bản gốc không bị đụng tới theo đúng cấu trúc, và Huỷ chỉ là giữ lại tham chiếu cũ.

## Key points
- Shallow copy sẽ làm lộ thay đổi của dòng hàng
- Deep copy các phần có thể thay đổi, hoặc dùng kiểu bất biến
- Lưu thì thay thế, Huỷ thì bỏ đi

## Why it matters
Biến định nghĩa thành một quyết định thiết kế mà người phỏng vấn có thể khai thác.
