---
summary: Hãy chọn collection theo thao tác bạn dùng nhiều nhất. List cho phần tử có thứ tự, Dictionary để tra theo key, HashSet cho tính duy nhất, và trong chữ ký method, hãy nhận interface đơn giản nhất đủ cho nhu cầu của bạn.
---

# Lesson

### Chọn collection nào?

| Bạn cần | Dùng | Chi phí chính |
|---|---|---|
| Phần tử theo thứ tự, truy cập bằng index | `List<T>` | Index O(1), tìm kiếm O(n) |
| Tìm theo key | `Dictionary<TKey, TValue>` | Trung bình O(1) |
| Phần tử duy nhất, "có trong này chưa?" | `HashSet<T>` | Trung bình O(1) |
| Vào trước ra trước | `Queue<T>` | O(1) |
| Vào sau ra trước | `Stack<T>` | O(1) |
| Luôn sắp xếp theo key | `SortedDictionary<TKey, TValue>` | O(log n) |
| Nhiều thread cùng dùng | `ConcurrentDictionary<TKey, TValue>` | Chậm hơn một chút |
| Kích thước cố định | `T[]` | Index O(1) |

`List<T>` là một mảng biết lớn lên. Khi đầy, nó cấp phát mảng lớn hơn và chép phần tử sang, nên `Add` trung bình là O(1). Chèn vào đầu danh sách tốn O(n), vì mọi thứ phải dịch đi.

### Cải tiến hay gặp nhất

```csharp
// O(n × m): mỗi đơn hàng lại dò cả danh sách
var result = orders.Where(o => vipIds.Contains(o.CustomerId)).ToList();   // vipIds là List<int>

// O(n + m): một dòng làm thay đổi chi phí
var vipSet = vipIds.ToHashSet();
var faster = orders.Where(o => vipSet.Contains(o.CustomerId)).ToList();
```

Với mười phần tử thì không khác gì. Với 100.000 đơn hàng và 10.000 id, đó là một tỉ phép so sánh so với khoảng một trăm nghìn lần tra cứu.

### Dùng dictionary an toàn

```csharp
if (prices.TryGetValue("book", out var price)) Console.WriteLine(price);

prices["pen"] = 5000;            // thêm mới hoặc thay thế
prices.Add("pen", 6000);         // ArgumentException: key đã tồn tại
var x = prices["ruler"];         // KeyNotFoundException
```

Đừng dựa vào thứ tự phần tử trong `Dictionary` hoặc `HashSet`.

### Các interface, từ đơn giản đến đầy đủ

- `IEnumerable<T>`: lặp qua được. Nó có thể là một truy vấn chưa chạy.
- `IReadOnlyCollection<T>`: có thêm `Count`. `IReadOnlyList<T>`: có thêm index.
- `ICollection<T>`: có thêm `Add` và `Remove`. `IList<T>`: có thêm index.
- `IQueryable<T>`: truy vấn mà EF Core chuyển thành SQL.

Một quy tắc hữu ích cho method: **nhận vào** kiểu đơn giản nhất bạn cần, **trả về** kiểu cụ thể. Nếu bạn chỉ lặp một lần, hãy nhận `IEnumerable<T>`, để người gọi truyền được list, mảng hoặc truy vấn. Hãy trả về `IReadOnlyList<T>` hoặc `List<T>`, để người gọi biết dữ liệu đã có sẵn. Khi không có kết quả, trả về collection rỗng, đừng trả về `null`.

### Đừng thay đổi list trong lúc đang lặp

```csharp
foreach (var item in items)
    if (item.IsExpired) items.Remove(item);   // InvalidOperationException

items.RemoveAll(item => item.IsExpired);      // đúng
```

### Collection expression

Từ C# 12 bạn có thể viết `List<int> a = [1, 2, 3];` và nối collection bằng `[..a, 4]`.

# Common mistakes

- Gọi `list.Contains` bên trong vòng lặp qua một list lớn khác.
- Kiểm tra `ContainsKey` rồi đọc bằng index, tức là tra hai lần. Hãy dùng `TryGetValue`.
- Xoá phần tử bên trong `foreach`.
- Dùng `Count() > 0` trên `IEnumerable`, có thể phải duyệt hết. Hãy dùng `Any()`.
- Để nhiều thread dùng chung một `Dictionary` thường.

# In practice

`List<T>` và `Dictionary<TKey, TValue>` đủ cho phần lớn code. Khi thứ gì đó chậm vì nhiều dữ liệu, hãy tìm trước tiên một phép tìm kiếm nằm trong vòng lặp.

# Question: col-choose
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khi nào bạn dùng `List<T>`, `Dictionary<TKey, TValue>` và `HashSet<T>`?

## Answer
Tôi chọn theo thao tác chính. `List<T>` giữ phần tử theo thứ tự và truy cập nhanh bằng index, nên tôi dùng nó cho kết quả để hiển thị hoặc lặp qua, nhưng tìm kiếm trong đó tốn O(n). `Dictionary<TKey, TValue>` tìm giá trị theo key với trung bình O(1), ví dụ sản phẩm theo id. `HashSet<T>` chỉ lưu phần tử duy nhất và trả lời "có trong này chưa?" với trung bình O(1), ví dụ các id đã xử lý. Một cải tiến điển hình là thay `list.Contains` trong vòng lặp bằng `HashSet`, đổi O(n × m) thành O(n + m). Với collection nhỏ thì khác biệt không đáng kể, nên tôi chọn cái dễ hiểu nhất. Nếu dùng class của mình làm key, `Equals` và `GetHashCode` phải đúng; record cho tôi sẵn cả hai.

## Key points
- List: thứ tự và index, tìm kiếm tốn O(n)
- Dictionary: tra theo key
- HashSet: phần tử duy nhất, kiểm tra tồn tại nhanh
- Ví dụ mà lựa chọn làm thay đổi độ phức tạp

## Why it matters
Nối cấu trúc dữ liệu với code C# bạn viết mỗi ngày.

# Question: col-modify
intent: Debugging
format: SingleChoice
difficulty: 1

## Prompt
Đoạn này ném `InvalidOperationException: Collection was modified`. Cách sửa tốt nhất là gì?

```csharp
foreach (var user in users)
    if (!user.IsActive) users.Remove(user);
```

## Choices
- [ ] Đặt vòng lặp trong `try` và `catch` rồi bỏ qua exception :: Vòng lặp dừng ngay ở lần xoá đầu tiên, nên vẫn còn user không hoạt động.
- [ ] Dùng `for (int i = 0; i < users.Count; i++)` và gọi `RemoveAt(i)` :: Sau khi xoá, phần tử kế tiếp dời vào vị trí `i` và bị bỏ qua.
- [x] `users.RemoveAll(u => !u.IsActive)` :: Đúng. Nó xoá tất cả trong một lượt và nói rõ nó làm gì.

## Answer
`foreach` trên `List<T>` kiểm tra rằng list chưa bị thay đổi kể từ khi vòng lặp bắt đầu. `RemoveAll` là cách rõ ràng và tốn O(n). Vòng `for` chạy ngược cũng đúng, nhưng dài hơn, và mỗi lần `RemoveAt` lại dời các phần tử phía sau.

## Key points
- Đừng thêm hoặc xoá trong foreach
- RemoveAll làm trong một lượt
- Vòng for chạy xuôi bỏ sót phần tử

## Why it matters
Gần như developer C# nào cũng sớm gặp exception này.

# Question: col-signature
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Một method trong repository trả về `IEnumerable<Order>`. Người gọi có thể gặp vấn đề gì, và bạn sẽ trả về kiểu nào thay thế?

## Answer
`IEnumerable<Order>` không cho biết dữ liệu đã được nạp hay là một truy vấn chưa chạy. Nếu đó là truy vấn EF Core trì hoãn, mỗi lần lặp sẽ chạy lại SQL, và nếu `DbContext` đã bị dispose, người gọi nhận exception ở một chỗ rất xa nguyên nhân. Người gọi cũng không có `Count` nếu không duyệt hết. Tôi sẽ chạy truy vấn ngay trong repository và trả về `Task<IReadOnlyList<Order>>`, dùng `ToListAsync`. Kiểu này nói rằng dữ liệu đã ở trong bộ nhớ, có số lượng và index, và báo hiệu người gọi không nên sửa nó. Với tham số tôi làm ngược lại, nhận `IEnumerable<T>` khi chỉ lặp một lần, để method dùng được với mọi collection. Nếu kết quả rất lớn, tôi thêm phân trang thay vì trả về tất cả.

## Key points
- IEnumerable có thể che giấu một truy vấn chưa chạy
- Rủi ro: truy vấn lặp lại, hoặc DbContext đã bị dispose
- Trả về IReadOnlyList đã nạp sẵn
- Nhận kiểu đơn giản, trả về kiểu cụ thể

## Why it matters
Cho thấy bạn nghĩ đến người sẽ gọi method của mình.
