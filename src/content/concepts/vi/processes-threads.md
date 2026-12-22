---
summary: Process là một chương trình đang chạy với bộ nhớ riêng, còn thread là các luồng làm việc bên trong nó và dùng chung bộ nhớ đó. Dùng chung giúp thread phối hợp nhanh, nhưng sinh ra race condition và deadlock, tức là các thread chờ nhau mãi mãi.
---

# Lesson

### Process và thread

- **Process (tiến trình)** là một chương trình đang chạy. Hệ điều hành cấp cho nó bộ nhớ riêng, nên bình thường process này không đọc hay phá được process khác.
- **Thread (luồng)** là một dòng thực thi bên trong process. Mỗi process có ít nhất một thread.

| | Process | Thread |
|---|---|---|
| Bộ nhớ | Riêng | Chung heap, nhưng stack riêng |
| Chi phí tạo | Cao | Thấp hơn, nhưng không miễn phí |
| Giao tiếp | Mạng, file, pipe | Biến dùng chung |
| Khi một cái hỏng | Các process khác vẫn chạy | Exception không được xử lý làm sập cả process |

API của bạn là một process xử lý nhiều request bằng nhiều thread.

### Đồng thời và song song

- **Đồng thời (concurrency)**: nhiều việc cùng dang dở trong một khoảng thời gian. Một nhân CPU làm được điều này bằng cách chuyển qua lại giữa chúng.
- **Song song (parallelism)**: nhiều việc chạy đúng cùng một lúc, trên nhiều nhân.

Một đầu bếp nấu xen kẽ ba món là đồng thời. Ba đầu bếp là song song. Việc chuyển thread (**context switch**) cũng tốn thời gian, nên nhiều thread hơn không phải lúc nào cũng nhanh hơn.

### Thread pool

Tạo một thread cho mỗi việc nhỏ là lãng phí. .NET giữ một **thread pool** và dùng lại các thread trong đó. Request của ASP.NET Core, `Task.Run` và phần code sau `await` đều chạy ở đó.

Nếu nhiều request chặn thread của mình, ví dụ bằng `.Result` hoặc `Thread.Sleep`, sẽ không còn thread rảnh cho việc mới. Server chậm hẳn trong khi CPU gần như không làm gì. Đó là **thread pool starvation**, và `await` tránh được nó bằng cách trả thread lại trong lúc chờ.

### CPU-bound hay I/O-bound?

- **I/O-bound**: chờ database, mạng hoặc ổ đĩa. Dùng `async`/`await`. Trong lúc chờ không cần thread nào.
- **CPU-bound**: tính toán thật, như đổi kích thước ảnh. Dùng nhiều thread, ví dụ với `Parallel.ForEach`, tối đa khoảng bằng số nhân.

### Deadlock

**Deadlock** xảy ra khi các thread chờ lẫn nhau và không cái nào chạy tiếp được:

```csharp
// Thread 1                      // Thread 2
lock (accountA)                  lock (accountB)
{                                {
    lock (accountB) { }              lock (accountA) { }
}                                }
```

Thread 1 giữ A và cần B. Thread 2 giữ B và cần A. Phải đủ bốn điều kiện: một khoá chỉ có một chủ, thread giữ khoá này trong lúc chờ khoá khác, không thể giật khoá khỏi tay thread đang giữ, và việc chờ tạo thành vòng tròn.

Phá được một điều kiện bất kỳ là hết deadlock. Cách thông thường là **luôn lấy khoá theo cùng một thứ tự**, ví dụ tài khoản có id nhỏ trước. Ngoài ra hãy giữ khoá thật ngắn, và đừng bao giờ gọi code chậm hoặc code lạ khi đang giữ khoá.

Database cũng có deadlock. SQL Server phát hiện ra và huỷ một trong các transaction, sau đó code của bạn có thể thử lại.

# Common mistakes

- Nói rằng `async` tạo ra thread mới. Chờ I/O không cần thread nào.
- Thêm thread để I/O nhanh hơn, trong khi `await` mới là công cụ đúng.
- Lấy hai khoá theo thứ tự khác nhau ở các method khác nhau.
- Tự tạo thread bằng `new Thread` cho việc nhỏ thay vì dùng pool.

# In practice

Trong ứng dụng web bạn hiếm khi tự tạo thread, nhưng code của bạn luôn chạy trên nhiều thread. Hãy nhớ rằng mọi dữ liệu `static` hoặc nằm trong singleton đều có thể bị nhiều request dùng cùng lúc.

# Question: thr-process
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Process và thread khác nhau thế nào?

## Answer
Process là một chương trình đang chạy với bộ nhớ riêng, được hệ điều hành cô lập với các process khác. Thread là một dòng thực thi bên trong process. Các thread của một process dùng chung heap, nhưng mỗi thread có stack riêng cho biến cục bộ và lời gọi hàm. Thread rẻ hơn khi tạo và chia sẻ dữ liệu trực tiếp được, nhưng chính việc chia sẻ đó gây ra race condition, nên tôi cần khoá hoặc phép toán nguyên tử. Process an toàn hơn, vì một process sập không kéo theo process khác, nhưng chúng phải giao tiếp qua thứ gì đó như mạng. Ví dụ, API ASP.NET Core của tôi là một process, và thread pool bên trong phục vụ nhiều request.

## Key points
- Process có bộ nhớ riêng; thread dùng chung
- Mỗi thread có stack riêng
- Thread rẻ hơn nhưng cần đồng bộ hoá
- Các process không bị ảnh hưởng khi process khác sập

## Why it matters
Câu hỏi kinh điển, và là nền để hiểu code async và race condition.

# Question: thr-deadlock
intent: Scenario
format: OpenEnded
difficulty: 2
parent: thr-process

## Prompt
`Transfer(from, to)` khoá tài khoản `from`, rồi khoá tài khoản `to`. Trên production, thỉnh thoảng chương trình bị treo. Vì sao, và sửa thế nào?

## Answer
Đó là deadlock. Nếu một thread chuyển tiền từ A sang B trong lúc thread khác chuyển từ B sang A, thread đầu giữ A và chờ B, thread sau giữ B và chờ A. Không cái nào chạy tiếp được. Nó chỉ xảy ra khi trùng thời điểm, nên thỉnh thoảng mới gặp. Tôi sẽ lấy khoá theo một thứ tự cố định, không phụ thuộc chiều chuyển, ví dụ luôn khoá tài khoản có id nhỏ hơn trước. Khi đó hai thread tranh cùng một khoá đầu tiên và không thể tạo thành vòng tròn. Tôi cũng giữ đoạn code trong khoá thật ngắn. Nếu tài khoản nằm trong database, tôi dùng transaction ở đó thay cho khoá trong C#, cập nhật các dòng theo cùng thứ tự, và thử lại nếu database báo deadlock.

## Key points
- Mỗi thread giữ một khoá và chờ khoá kia
- Phụ thuộc thời điểm nên hiếm gặp
- Cách sửa: luôn khoá theo cùng thứ tự
- Giữ khoá ngắn; dữ liệu chung thì dùng database

## Why it matters
Cho thấy bạn giải thích được một lần treo mà không ai tái hiện theo ý muốn được.

# Question: thr-starvation
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Một API gọi dịch vụ đối tác vốn chậm. Khi tải cao, nó phản hồi rất chậm nhưng CPU chỉ ở mức 5%. Code dùng `client.GetStringAsync(url).Result`. Cách sửa tốt nhất là gì?

## Choices
- [ ] Bọc lời gọi trong `Task.Run` :: Việc chờ chỉ chuyển sang một thread khác của pool, và đến lượt thread đó bị chặn.
- [x] Đổi method thành `async` và `await` lời gọi :: Đúng. Thread quay về pool trong lúc chờ và phục vụ được request khác.
- [ ] Dùng server có nhiều nhân CPU hơn :: CPU đang rảnh. Các thread đang chờ, không phải đang tính.

## Answer
CPU thấp mà phản hồi chậm gợi ý rằng các thread đang chờ. `.Result` chặn một thread của pool cho mỗi request, và khi tất cả đều bị chặn, request mới phải xếp hàng. Với `await`, không thread nào bị giữ trong lúc gọi mạng. Đặt thêm timeout cho lời gọi cũng có ích.

## Key points
- CPU thấp mà chậm: thread đang bị chặn
- .Result giữ thread trong lúc chờ
- await giải phóng thread
- Task.Run không làm mất việc chờ

## Why it matters
Nối kiến thức về thread và async với một sự cố production có thật.
