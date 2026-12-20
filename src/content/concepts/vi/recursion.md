---
summary: Hàm đệ quy giải một bài toán bằng cách gọi chính nó trên phiên bản nhỏ hơn của bài toán, cho đến khi tới trường hợp cơ sở có thể trả lời trực tiếp.
---

# Lesson

Đệ quy (recursion) nghĩa là một hàm gọi chính nó. Mọi hàm đệ quy đúng đều có hai phần:

1. Một **trường hợp cơ sở (base case)** được trả lời trực tiếp, không đệ quy.
2. Một **trường hợp đệ quy** thu nhỏ bài toán và gọi chính nó trên phần nhỏ hơn.

```csharp
int Factorial(int n)
{
    if (n <= 1) return 1;          // trường hợp cơ sở
    return n * Factorial(n - 1);   // bài toán nhỏ hơn
}
```

### Điều gì xảy ra lúc chạy

Mỗi lời gọi có **stack frame** riêng chứa tham số và biến cục bộ. `Factorial(4)` chờ `Factorial(3)`, cái này chờ `Factorial(2)`, và cứ thế. Khi trường hợp cơ sở trả về, các frame được tháo dần và nhân ngược lên. Quá nhiều lời gọi lồng nhau làm cạn stack: một `StackOverflowException`, không thể catch trong .NET và làm crash process. Thiếu trường hợp cơ sở hoặc không bao giờ tới được nó gây ra đúng điều đó.

### Khi nào đệ quy phù hợp

Đệ quy tự nhiên khi bản thân dữ liệu có tính đệ quy: cây (thư mục chứa thư mục), JSON lồng nhau, phân tích biểu thức, thuật toán chia để trị như merge sort và tìm kiếm nhị phân.

```csharp
long FolderSize(DirectoryInfo dir) =>
    dir.GetFiles().Sum(f => f.Length) +
    dir.GetDirectories().Sum(FolderSize);
```

### Đệ quy và vòng lặp

Mọi đệ quy đều viết được thành vòng lặp, đôi khi cần một stack tường minh. Vòng lặp tránh tràn stack và chi phí gọi hàm; đệ quy thường rõ ràng hơn với bài toán dạng cây. Với input rất sâu, như danh sách liên kết một triệu node, hãy ưu tiên vòng lặp.

### Công việc lặp lại

Fibonacci đệ quy ngây thơ tính lại cùng một giá trị số lần tăng theo cấp số mũ. Lưu đệm kết quả (**memoisation**) hoặc tính từ dưới lên sẽ khắc phục.

# Common mistakes

- Trường hợp cơ sở không bao giờ tới được, như `n == 0` khi `n` có thể bắt đầu âm.
- Không thu nhỏ bài toán sau mỗi lời gọi.
- Dùng đệ quy với input rất sâu và làm tràn stack.
- Bỏ qua công việc lặp lại theo cấp số mũ, như Fibonacci ngây thơ.

# In practice

Bạn sẽ dùng đệ quy cho cấu trúc cây: menu có menu con, chuỗi bình luận, phân cấp danh mục, hệ thống file. Trong phỏng vấn nó xuất hiện ở duyệt cây, sinh tổ hợp, và như một câu hỏi tiếp theo: "bạn làm được mà không dùng đệ quy không?"

# Question: rec-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Đệ quy là gì, và hai phần mà mọi hàm đệ quy cần là gì? Điều gì xảy ra nếu thiếu một phần?

## Answer
Đệ quy là khi một hàm giải bài toán bằng cách gọi chính nó trên phiên bản nhỏ hơn của cùng bài toán. Nó cần một trường hợp cơ sở, được trả lời trực tiếp không đệ quy, và một trường hợp đệ quy, thu nhỏ bài toán và gọi lại hàm để tiến dần tới trường hợp cơ sở. Mỗi lời gọi dùng một stack frame. Nếu thiếu trường hợp cơ sở hoặc không bao giờ tới được nó, các lời gọi không bao giờ dừng, call stack đầy lên, và chương trình crash vì tràn stack.

## Key points
- Hàm gọi chính nó trên bài toán nhỏ hơn
- Trường hợp cơ sở và trường hợp đệ quy
- Mỗi lời gọi dùng một stack frame
- Thiếu trường hợp cơ sở dẫn tới tràn stack

## Why it matters
Cần thiết cho cây và nhiều câu hỏi thuật toán.

# Question: rec-fib
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Vì sao đoạn này trở nên cực kỳ chậm khi khoảng `n = 45`, và bạn sẽ sửa thế nào?

```csharp
long Fib(int n) => n < 2 ? n : Fib(n - 1) + Fib(n - 2);
```

## Answer
Mỗi lời gọi tạo thêm hai lời gọi, và cùng các giá trị bị tính đi tính lại: `Fib(n - 2)` được tính bên trong `Fib(n - 1)` và lại được tính trực tiếp. Số lời gọi tăng xấp xỉ theo cấp số mũ, khoảng O(2ⁿ). Cách sửa là tránh công việc lặp lại: hoặc memoise kết quả trong một dictionary hay mảng để mỗi `Fib(k)` chỉ được tính một lần, hoặc tính từ dưới lên bằng vòng lặp giữ hai giá trị cuối, thời gian O(n) và bộ nhớ O(1).

```csharp
long Fib(int n)
{
    long a = 0, b = 1;
    for (int i = 0; i < n; i++) (a, b) = (b, a + b);
    return a;
}
```

## Key points
- Các bài toán con bị tính lại
- Số lời gọi theo cấp số mũ
- Memoisation hoặc vòng lặp từ dưới lên
- O(n) sau khi sửa

## Why it matters
Một bài kinh điển kiểm tra cả đệ quy lẫn độ phức tạp.

# Question: rec-stack
intent: Comparison
format: SingleChoice
difficulty: 2
parent: rec-explain

## Prompt
Bạn cần xử lý một danh sách liên kết có 2 triệu node. Vì sao lời giải đệ quy có thể thất bại trong khi vòng lặp thì chạy được?

## Choices
- [ ] Đệ quy không truy cập được node của danh sách liên kết :: Truy cập được; vấn đề là độ sâu.
- [x] Mỗi lời gọi đệ quy thêm một stack frame, và 2 triệu lời gọi lồng nhau làm tràn call stack :: Đúng. Vòng lặp dùng lượng stack không đổi.
- [ ] Vòng lặp luôn nhanh hơn đệ quy trong C# :: Tốc độ không phải vấn đề chính ở đây; crash mới là.

## Answer
Mỗi lời gọi đệ quy thêm một frame vào call stack, vốn có giới hạn (mặc định khoảng 1 MB mỗi thread). Hai triệu lời gọi lồng nhau làm tràn nó và crash process. Vòng lặp xử lý các node với lượng stack không đổi.

## Key points
- Mỗi lời gọi một stack frame
- Kích thước stack có giới hạn
- Dùng vòng lặp cho input rất sâu

## Why it matters
Cho thấy bạn biết giới hạn thực tế của đệ quy.
