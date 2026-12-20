---
summary: Mảng lưu các phần tử liền kề nhau, nên đọc theo index là tức thì nhưng chèn vào giữa phải dịch mọi thứ. Danh sách liên kết nối các node thành chuỗi, nên chèn rẻ khi đã ở đúng chỗ nhưng tìm một vị trí thì chậm.
---

# Lesson

Cả hai đều lưu một dãy phần tử. Chúng khác nhau ở cách phần tử nằm trong bộ nhớ, và điều đó quyết định thao tác nào nhanh.

### Mảng (và `List<T>`)

Các phần tử nằm trong một **khối bộ nhớ liên tục**. Địa chỉ của phần tử `i` đơn giản là `start + i × size`, nên:

- Đọc hoặc ghi theo index: **O(1)**.
- Chèn hoặc xoá ở cuối: trung bình **O(1)** (`List<T>` tăng kích thước bằng cách cấp phát mảng lớn hơn rồi sao chép, thỉnh thoảng mới xảy ra).
- Chèn hoặc xoá ở giữa hay ở đầu: **O(n)**, vì mọi phần tử phía sau phải dịch chuyển.
- Rất thân thiện với cache: các phần tử cạnh nhau nằm sát nhau trong bộ nhớ, giúp vòng lặp nhanh trong thực tế.

`List<T>` trong C# là một mảng có thể thay đổi kích thước.

### Danh sách liên kết

Mỗi **node** giữ một giá trị và tham chiếu tới node kế tiếp (và node trước đó trong danh sách liên kết đôi, như `LinkedList<T>` của C#).

- Truy cập theo index: **O(n)**: bạn phải đi từ đầu.
- Chèn hoặc xoá khi đã giữ sẵn node: **O(1)**: chỉ cần nối lại các node lân cận.
- Chèn ở đầu: **O(1)**.
- Tốn thêm bộ nhớ cho tham chiếu ở mỗi phần tử, và các node nằm rải rác trong bộ nhớ, nên duyệt chậm hơn so với mảng.

```text
Array:       [ 10 | 20 | 30 | 40 ]

Linked list: [10]→[20]→[30]→[40]→null
```

### Nên dùng cái nào

| Thao tác | Mảng / `List<T>` | Danh sách liên kết |
|---|---|---|
| Lấy phần tử i | O(1) | O(n) |
| Thêm vào cuối | O(1) khấu hao | O(1) |
| Chèn vào đầu | O(n) | O(1) |
| Chèn vào giữa (đã biết vị trí) | O(n) | O(1) |
| Tìm một giá trị | O(n) | O(n) |

Trong thực tế, `List<T>` gần như luôn là lựa chọn mặc định đúng. Danh sách liên kết chỉ thắng khi bạn chèn hoặc xoá ở giữa rất thường xuyên *và* đã giữ sẵn tham chiếu tới node, như trong LRU cache.

# Common mistakes

- Nói danh sách liên kết nhanh hơn "khi chèn" mà không lưu ý phải tìm vị trí trước, tốn O(n).
- Quên rằng `List<T>` được xây trên mảng.
- Bỏ qua tính cục bộ của bộ nhớ: mảng trong thực tế thường nhanh hơn những gì Big-O gợi ý.

# In practice

Bạn sẽ dùng `List<T>` và mảng hằng ngày và hiếm khi dùng `LinkedList<T>`. Giá trị khi phỏng vấn là giải thích được vì sao: đánh đổi giữa truy cập theo index và chèn rẻ, và cách bố trí bộ nhớ ảnh hưởng tới tốc độ.

# Question: avl-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
So sánh mảng và danh sách liên kết. Khi nào bạn chọn mỗi loại?

## Answer
Mảng lưu các phần tử liên tục trong bộ nhớ, nên truy cập phần tử theo index là O(1), và duyệt nhanh nhờ tính cục bộ của cache, nhưng chèn hoặc xoá ở giữa hay ở đầu là O(n) vì các phần tử phía sau phải dịch chuyển. Danh sách liên kết lưu các node trỏ tới node kế tiếp, nên chèn hoặc xoá là O(1) khi đã giữ node, và thêm vào đầu là O(1), nhưng truy cập theo index là O(n) vì phải đi từ đầu, và mỗi node tốn thêm bộ nhớ. Tôi chọn mảng hoặc `List<T>` làm mặc định, nhất là khi đọc theo index hoặc duyệt nhiều. Danh sách liên kết chỉ đáng dùng khi tôi thường xuyên chèn hoặc xoá ở giữa và đã có sẵn tham chiếu tới node, như trong LRU cache.

## Key points
- Bộ nhớ liên tục và các node liên kết
- Truy cập theo index O(1) và O(n)
- Chèn giữa O(n) và O(1) khi đã biết node
- Mặc định dùng mảng/`List<T>`, kèm một trường hợp cho danh sách liên kết

## Why it matters
Một câu hỏi mở đầu tiêu chuẩn về cấu trúc dữ liệu.

# Question: avl-front
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Bạn gọi `list.Insert(0, item)` trên một `List<int>` có n phần tử, n lần trong một vòng lặp. Tổng độ phức tạp thời gian là bao nhiêu?

## Choices
- [ ] O(n) :: Bản thân mỗi lần chèn ở index 0 là O(n), không phải O(1).
- [ ] O(n log n) :: Không có gì ở đây chia đôi khối lượng công việc.
- [x] O(n²) :: Mỗi lần chèn ở đầu dịch mọi phần tử hiện có, và bạn làm việc đó n lần.

## Answer
O(n²). `List<T>` được xây trên mảng, nên chèn ở index 0 dịch tất cả phần tử hiện có đi một vị trí, một thao tác O(n), lặp lại n lần. Thêm vào cuối rồi đảo ngược một lần, hoặc dùng cấu trúc có thao tác chèn đầu rẻ, sẽ tránh được điều đó.

## Key points
- `List<T>` bên dưới là mảng
- Chèn ở đầu dịch mọi phần tử
- Lặp n lần cho ra O(n²)

## Why it matters
Kết nối kiến thức cấu trúc dữ liệu với hiệu năng thực tế.
