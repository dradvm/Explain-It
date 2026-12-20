---
summary: Stack là vào sau ra trước; queue là vào trước ra trước. Chọn đúng cấu trúc biến nhiều bài toán, từ undo đến kiểm tra ngoặc đến xử lý công việc, thành code đơn giản.
---

# Lesson

Cả hai đều chứa các phần tử đang chờ xử lý. Chúng khác nhau ở **phần tử nào được lấy ra tiếp theo**.

### Stack: vào sau, ra trước (LIFO)

Giống một chồng đĩa: bạn đặt lên trên và lấy từ trên.

```csharp
var stack = new Stack<string>();
stack.Push("a");
stack.Push("b");
stack.Pop();   // "b"
stack.Peek();  // "a" (xem mà không lấy ra)
```

Ứng dụng: lịch sử undo, nút back của trình duyệt, **call stack** của chương trình, kiểm tra ngoặc, duyệt theo chiều sâu.

### Queue: vào trước, ra trước (FIFO)

Giống một hàng chờ ở quầy: bạn xếp vào cuối và rời khỏi từ đầu.

```csharp
var queue = new Queue<string>();
queue.Enqueue("a");
queue.Enqueue("b");
queue.Dequeue(); // "a"
```

Ứng dụng: xử lý công việc theo thứ tự đến, hàng đợi in, message queue giữa các service, duyệt theo chiều rộng.

Mọi thao tác `Push`, `Pop`, `Enqueue` và `Dequeue` đều là **O(1)**.

### Bài kinh điển: ngoặc cân bằng

```csharp
bool IsBalanced(string s)
{
    var pairs = new Dictionary<char, char> { [')'] = '(', [']'] = '[', ['}'] = '{' };
    var stack = new Stack<char>();
    foreach (var c in s)
    {
        if (c is '(' or '[' or '{') stack.Push(c);
        else if (pairs.TryGetValue(c, out var open))
        {
            if (stack.Count == 0 || stack.Pop() != open) return false;
        }
    }
    return stack.Count == 0;
}
```

Ngoặc mở gần nhất phải được đóng trước: đó chính xác là LIFO.

### Hàng đợi ưu tiên

Khi phần tử nên được lấy ra theo mức độ quan trọng thay vì thứ tự, hãy dùng `PriorityQueue<TElement, TPriority>`, như các công việc theo hạn chót.

# Common mistakes

- Nhầm lẫn phần tử rời khỏi từ đầu nào.
- Gọi `Pop` hoặc `Dequeue` trên collection rỗng, sẽ throw: hãy kiểm tra `Count` hoặc dùng `TryPop` / `TryDequeue`.
- Dùng `List<T>` và `RemoveAt(0)` làm queue, tốn O(n) mỗi lần lấy ra.

# In practice

Bạn dùng queue bất cứ khi nào công việc được chuyển đi để xử lý sau, từ background job đến message broker. Stack xuất hiện trong phân tích cú pháp, tính năng undo và bất cứ đâu bạn cần quay lui.

# Question: sq-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa stack và queue là gì? Cho một ứng dụng thực tế của mỗi cái.

## Answer
Stack là vào sau ra trước: phần tử được thêm gần nhất là phần tử đầu tiên bị lấy ra, giống một chồng đĩa. Các thao tác của nó là push, pop và peek, đều O(1). Một ứng dụng thực tế là undo: mỗi hành động được push, và undo pop hành động gần nhất. Queue là vào trước ra trước: phần tử rời đi theo thứ tự đến, giống một hàng chờ ở quầy, với enqueue và dequeue O(1). Một ứng dụng thực tế là xử lý background job hoặc lệnh in theo thứ tự đến. Call stack của chương trình và tìm kiếm theo chiều rộng là những ví dụ phổ biến khác cho mỗi loại.

## Key points
- Stack là LIFO, queue là FIFO
- Các thao tác cốt lõi và chi phí O(1)
- Một ứng dụng thực tế hợp lệ cho mỗi loại

## Why it matters
Từ vựng cơ bản mà nhiều câu hỏi thuật toán dựa vào.

# Question: sq-brackets
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Bạn sẽ kiểm tra một chuỗi ngoặc như `"{[()]}"` có cân bằng không thế nào? Cấu trúc dữ liệu nào phù hợp, và vì sao?

## Answer
Stack phù hợp, vì ngoặc mở gần nhất phải là ngoặc được đóng đầu tiên, tức vào sau ra trước. Tôi duyệt chuỗi: gặp ngoặc mở thì push; gặp ngoặc đóng thì kiểm tra stack không rỗng và ngoặc được pop ra là ngoặc mở tương ứng, nếu không thì chuỗi không cân bằng. Cuối cùng chuỗi chỉ cân bằng nếu stack rỗng, nghĩa là mọi ngoặc mở đều đã được đóng. Thời gian O(n) và bộ nhớ O(n) trong trường hợp xấu nhất.

## Key points
- Chọn stack và giải thích vì sao (LIFO)
- Push ngoặc mở, pop và so sánh khi gặp ngoặc đóng
- Xử lý stack rỗng và ngoặc mở còn sót
- Thời gian O(n)

## Why it matters
Một câu hỏi viết code rất phổ biến với fresher.
