---
summary: Các thuật toán sắp xếp đơn giản như bubble sort và insertion sort là O(n²); merge sort và quicksort là O(n log n). Thực tế bạn gọi hàm sort có sẵn, nhưng nên biết nó tốn bao nhiêu và "ổn định" nghĩa là gì.
---

# Lesson

Bạn gần như không bao giờ phải tự viết thuật toán sắp xếp ở chỗ làm, nhưng phỏng vấn dùng sắp xếp để kiểm tra hiểu biết của bạn về độ phức tạp và đánh đổi.

### Sắp xếp O(n²)

- **Bubble sort:** liên tục đổi chỗ các phần tử kề nhau bị sai thứ tự. Dễ giải thích, chậm.
- **Insertion sort:** lấy từng phần tử và chèn vào đúng chỗ giữa các phần tử đã sắp xếp, giống như xếp bài trên tay. O(n²) nói chung, nhưng rất nhanh với dữ liệu nhỏ hoặc **gần như đã sắp xếp**.

### Sắp xếp O(n log n)

- **Merge sort:** chia đôi danh sách, sắp xếp đệ quy từng nửa, rồi trộn hai nửa đã sắp xếp. Luôn O(n log n), cần thêm O(n) bộ nhớ, và **ổn định**.
- **Quicksort:** chọn một pivot, đặt các phần tử nhỏ hơn trước nó và lớn hơn sau nó, rồi sắp xếp đệ quy từng bên. O(n log n) trung bình và rất nhanh trong thực tế; O(n²) trong trường hợp xấu nhất với pivot tệ.

Không thuật toán sắp xếp dựa trên so sánh nào có thể nhanh hơn O(n log n) nói chung.

### Sắp xếp ổn định

Một thuật toán sắp xếp là **ổn định (stable)** nếu các phần tử so sánh bằng nhau giữ nguyên thứ tự ban đầu. Điều này quan trọng khi sắp xếp theo nhiều khoá: sắp xếp đơn hàng theo ngày, rồi sắp xếp *ổn định* theo khách hàng, và đơn của mỗi khách hàng vẫn giữ thứ tự theo ngày.

### Trong .NET

```csharp
var names = new List<string> { "Minh", "An", "Lan" };
names.Sort();                                  // tại chỗ, không ổn định (introsort)

var byAge = people.OrderBy(p => p.Age)         // trả về một chuỗi mới, ổn định
                  .ThenBy(p => p.Name)
                  .ToList();
```

- `List<T>.Sort` và `Array.Sort` sắp xếp **tại chỗ** bằng introsort (quicksort có phương án dự phòng), O(n log n), **không ổn định**.
- `OrderBy` của LINQ là **ổn định**, không đụng tới nguồn, và được tính toán trì hoãn.

# Common mistakes

- Viết bubble sort khi hàm sort có sẵn là đủ.
- Giả định `List<T>.Sort` là ổn định.
- Quên rằng `OrderBy` trả về một chuỗi mới và không thay đổi list.
- Sắp xếp cả danh sách chỉ để tìm giá trị lớn nhất, việc chỉ cần O(n) với một lượt duyệt.

# In practice

Dùng `OrderBy`/`ThenBy` hoặc `Sort` với comparer, và biết rằng sắp xếp tốn O(n log n). Trong database, `ORDER BY` trên bảng lớn có lợi từ index; sắp xếp bằng C# sau khi tải mọi thứ là lỗi hiệu năng phổ biến.

# Question: sort-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
So sánh bubble sort, merge sort và quicksort về độ phức tạp thời gian và ứng dụng thực tế.

## Answer
Bubble sort liên tục đổi chỗ các phần tử kề nhau bị sai thứ tự; nó là O(n²) và chỉ hữu ích để dạy học. Merge sort chia danh sách, sắp xếp đệ quy hai nửa và trộn chúng; nó luôn O(n log n), ổn định, nhưng cần thêm O(n) bộ nhớ. Quicksort phân hoạch quanh một pivot và sắp xếp đệ quy hai bên; trung bình O(n log n) và thường nhanh nhất trong thực tế vì làm việc tại chỗ với hành vi cache tốt, nhưng trường hợp xấu nhất là O(n²) với pivot tệ. Thư viện thực tế dùng thuật toán lai; `Array.Sort` của .NET dùng introsort, chuyển sang heapsort để tránh trường hợp xấu nhất và dùng insertion sort cho các đoạn nhỏ.

## Key points
- Bubble O(n²)
- Merge O(n log n), ổn định, tốn thêm bộ nhớ
- Quicksort trung bình O(n log n), xấu nhất O(n²), nhanh trong thực tế
- Thư viện dùng thuật toán lai

## Why it matters
Kiểm tra cùng lúc hiểu biết về độ phức tạp và khả năng đánh giá thực tế.

# Question: sort-stable
intent: Conceptual
format: SingleChoice
difficulty: 2

## Prompt
Một thuật toán sắp xếp là ổn định nghĩa là gì?

## Choices
- [ ] Nó luôn mất thời gian O(n log n) :: Tính ổn định là về thứ tự, không phải tốc độ.
- [x] Các phần tử so sánh bằng nhau giữ nguyên thứ tự tương đối ban đầu :: Đúng, điều này quan trọng khi sắp xếp theo nhiều khoá.
- [ ] Nó không bao giờ thay đổi danh sách gốc :: Đó là mô tả việc không sắp xếp tại chỗ, một tính chất khác.

## Answer
Sắp xếp ổn định giữ các phần tử bằng nhau theo thứ tự tương đối ban đầu. Điều đó cho phép bạn sắp xếp theo một khoá rồi theo khoá khác mà không mất thứ tự đầu tiên. `OrderBy` của LINQ là ổn định; `List<T>.Sort` thì không.

## Key points
- Phần tử bằng nhau giữ thứ tự
- Quan trọng khi sắp xếp nhiều khoá

## Why it matters
Một câu hỏi tiếp theo phổ biến cho thấy độ sâu vượt ra ngoài Big-O.

# Question: sort-max
intent: Application
format: OpenEnded
difficulty: 1
parent: sort-compare

## Prompt
Một đồng đội tìm sản phẩm đắt nhất bằng `products.OrderByDescending(p => p.Price).First()`. Có cách nào tốt hơn không?

## Answer
Sắp xếp cả danh sách tốn O(n log n) chỉ để đọc một phần tử, và còn cấp phát chuỗi đã sắp xếp. Tìm giá trị lớn nhất chỉ cần một lượt duyệt, O(n): `products.MaxBy(p => p.Price)` từ .NET 6 trở đi trả về sản phẩm có giá cao nhất. Với truy vấn database, `OrderByDescending(...).First()` là ổn vì nó trở thành `ORDER BY ... TOP 1`, thứ database có thể phục vụ từ index. Câu trả lời phụ thuộc vào việc code chạy trong bộ nhớ hay trong SQL.

## Key points
- Sắp xếp là O(n log n) cho một việc chỉ cần O(n)
- Dùng `MaxBy` hoặc một lượt duyệt
- Lưu ý khác biệt giữa trong bộ nhớ và database

## Why it matters
Cho thấy bạn chọn đúng công cụ cho việc.
