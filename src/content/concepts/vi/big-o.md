---
summary: Big-O mô tả khối lượng công việc của một thuật toán tăng thế nào khi đầu vào tăng. Nó cho phép bạn so sánh các cách tiếp cận trước khi viết chúng.
---

# Lesson

Big-O trả lời một câu hỏi: **khi đầu vào lớn hơn, thuật toán phải làm thêm bao nhiêu việc?** Nó bỏ qua hằng số và đầu vào nhỏ, chỉ tập trung vào tốc độ tăng trưởng.

### Những loại bạn sẽ gặp

| Big-O | Tên | Ví dụ |
|---|---|---|
| O(1) | Hằng số | Đọc `array[i]`, tra một key trong hash map |
| O(log n) | Logarit | Tìm kiếm nhị phân trong mảng đã sắp xếp |
| O(n) | Tuyến tính | Duyệt một danh sách một lần |
| O(n log n) | Tuyến tính-logarit | Các thuật toán sắp xếp tốt |
| O(n²) | Bậc hai | Vòng lặp lồng trong vòng lặp trên cùng một danh sách |

Với một triệu phần tử, O(n) là khoảng một triệu bước; O(n²) là một nghìn tỷ. Đó là khác biệt giữa tức thì và không bao giờ xong.

### Đọc độ phức tạp từ code

```csharp
// O(n²): với mỗi phần tử, quét lại toàn bộ các phần tử
bool HasDuplicate(int[] items)
{
    for (int i = 0; i < items.Length; i++)
        for (int j = i + 1; j < items.Length; j++)
            if (items[i] == items[j]) return true;
    return false;
}

// O(n): một lượt duyệt, tra cứu O(1) trong HashSet
bool HasDuplicateFast(int[] items)
{
    var seen = new HashSet<int>();
    foreach (var item in items)
        if (!seen.Add(item)) return true;
    return false;
}
```

Phiên bản thứ hai dùng thêm bộ nhớ (cái set) để tiết kiệm thời gian. **Đánh đổi thời gian–bộ nhớ** đó là một trong những nước đi phổ biến nhất trong bài phỏng vấn.

### Quy tắc kinh nghiệm

- Các bước tuần tự thì cộng lại, và giữ phần lớn nhất: O(n) + O(n²) là O(n²).
- Vòng lặp lồng nhau trên cùng đầu vào thì nhân lên.
- Bỏ hằng số: O(2n) là O(n).
- Nói rõ đầu vào nào: hai danh sách khác nhau cho O(n + m) hoặc O(n·m), không phải O(n²).

Big-O thường mô tả **trường hợp xấu nhất**. Hãy nói thêm độ phức tạp bộ nhớ khi bạn dùng thêm bộ nhớ.

# Common mistakes

- Gọi vòng lặp trên hai đầu vào khác nhau là O(n²) thay vì O(n·m).
- Quên chi phí của các thao tác bên trong vòng lặp, như `list.Contains` (O(n)) trong vòng lặp.
- Coi Big-O là tốc độ thực tế: một thuật toán O(n) với hằng số khổng lồ có thể chậm hơn với đầu vào nhỏ.

# In practice

Ở chỗ làm bạn hiếm khi tính Big-O một cách hình thức, nhưng bạn liên tục nhận ra nó: một `Contains` trên danh sách trong vòng lặp, một truy vấn trong vòng lặp (vấn đề N+1), tải cả bảng chỉ để đếm số dòng. Nhận ra "cái này tăng theo dữ liệu" trước khi nó lên production mới là kỹ năng thật sự.

# Question: bo-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Ký hiệu Big-O mô tả điều gì? Giải thích O(1), O(n) và O(n²) kèm ví dụ cho mỗi loại.

## Answer
Big-O mô tả thời gian chạy (hoặc bộ nhớ) của một thuật toán tăng thế nào khi kích thước đầu vào tăng, bỏ qua hằng số, thường xét trường hợp xấu nhất. O(1) nghĩa là khối lượng việc không phụ thuộc kích thước đầu vào, như đọc phần tử mảng theo index hay tra cứu hash map. O(n) nghĩa là khối lượng việc tăng tỷ lệ thuận với đầu vào, như duyệt danh sách một lần để tìm giá trị lớn nhất. O(n²) nghĩa là khối lượng việc tăng theo bình phương đầu vào, thường là vòng lặp lồng trong vòng lặp trên cùng dữ liệu, như so sánh mọi cặp phần tử để tìm trùng lặp. Mục đích là dự đoán một cách tiếp cận hoạt động ra sao khi dữ liệu lớn lên.

## Key points
- Tốc độ tăng trưởng khi đầu vào tăng, bỏ qua hằng số
- Thường là trường hợp xấu nhất
- Ví dụ đúng cho O(1), O(n) và O(n²)

## Why it matters
Bộ từ vựng mà mọi câu hỏi thuật toán đều dựa vào.

# Question: bo-analyze
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
Độ phức tạp thời gian của method này là gì, biết `orders` có n phần tử và `vipIds` là một `List<int>` có m phần tử?

```csharp
int CountVipOrders(List<Order> orders, List<int> vipIds)
{
    int count = 0;
    foreach (var order in orders)
        if (vipIds.Contains(order.CustomerId))
            count++;
    return count;
}
```

## Choices
- [ ] O(n) :: `List.Contains` không miễn phí: nó quét cả danh sách.
- [x] O(n·m) :: Với mỗi đơn trong n đơn hàng, `Contains` quét tới m id.
- [ ] O(n²) :: Hai đầu vào có kích thước khác nhau, nên câu trả lời chính xác là O(n·m).
- [ ] O(log n) :: Không có gì ở đây chia đôi không gian tìm kiếm.

## Answer
O(n·m). Vòng lặp chạy n lần và `List<int>.Contains` mỗi lần quét tuyến tính tới m phần tử. Chuyển `vipIds` thành `HashSet<int>` trước sẽ khiến mỗi lần tra cứu là O(1), nên cả method thành O(n + m).

## Key points
- Chi phí tuyến tính ẩn của `List.Contains`
- Hai kích thước đầu vào khác nhau
- Sửa: dùng `HashSet` để tra cứu O(1)

## Why it matters
Nhận ra chi phí ẩn trong vòng lặp là kỹ năng Big-O thực tế nhất.

# Question: bo-tradeoff
intent: Application
format: OpenEnded
difficulty: 2
parent: bo-analyze

## Prompt
Bạn đổi `vipIds` thành `HashSet<int>`. Bạn được gì, mất gì, và khi nào việc này không đáng?

## Answer
Mỗi lần tra cứu trung bình là O(1) thay vì O(m), nên method đi từ O(n·m) xuống O(n + m), tính cả chi phí O(m) để dựng set. Cái giá là thêm bộ nhớ cho set và thời gian dựng nó. Nó không đáng khi các danh sách rất nhỏ, chẳng hạn vài phần tử, khi quét tuyến tính cũng nhanh như vậy và đơn giản hơn, hoặc khi bạn chỉ tra cứu một lần, vì riêng việc dựng set đã tốn O(m).

## Key points
- Thời gian từ O(n·m) xuống O(n + m)
- Tốn bộ nhớ và thời gian dựng
- Không đáng với đầu vào rất nhỏ hoặc chỉ tra cứu một lần

## Why it matters
Cho thấy bạn coi Big-O là công cụ đánh đổi, không phải luật cứng.
