---
summary: Race condition xảy ra khi kết quả phụ thuộc vào thời điểm của các thao tác chạy đồng thời trên dữ liệu dùng chung. Sửa bằng cách không dùng chung, hoặc làm cho thao tác cập nhật trở nên nguyên tử.
---

# Lesson

Khi hai đoạn code chạy cùng lúc và cùng chạm vào một dữ liệu, kết quả có thể phụ thuộc vào đoạn nào tình cờ chạy trước. Đó là **race condition** (tranh chấp). Nó sinh ra những lỗi chỉ thỉnh thoảng xuất hiện, khi tải cao, và biến mất khi bạn debug.

### Ví dụ kinh điển

```csharp
int count = 0;
Parallel.For(0, 100_000, _ => count++);
Console.WriteLine(count); // thường nhỏ hơn 100000
```

`count++` trông như một bước nhưng thực ra là ba: đọc `count`, cộng một, ghi lại. Hai thread có thể cùng đọc 41, cùng ghi 42, và một lần tăng bị mất.

### Cách sửa

- **Làm cho nó nguyên tử:** `Interlocked.Increment(ref count);`
- **Khoá (lock):** chỉ một thread tại một thời điểm chạy đoạn găng.

```csharp
private readonly object _gate = new();
lock (_gate) { balance -= amount; }
```

- **Không dùng chung:** cho mỗi thread dữ liệu riêng và gộp kết quả ở cuối, hoặc dùng collection thread-safe như `ConcurrentDictionary`.

### Race không chỉ là chuyện thread

Điều tương tự xảy ra giữa các web request và trong database. Hai người dùng cùng mua món hàng cuối cùng một lúc: cả hai request kiểm tra `stock > 0`, cả hai thấy 1, cả hai bán nó. Một `lock` của C# không sửa được điều này, vì các request có thể chạy trên các server khác nhau. Cách sửa nằm ở database: một lệnh update có điều kiện, một transaction với mức isolation phù hợp, hoặc optimistic concurrency.

```sql
UPDATE Products SET Stock = Stock - 1
WHERE Id = @id AND Stock > 0;   -- kiểm tra và thay đổi trong một câu lệnh nguyên tử
```

Mẫu cần để ý là **kiểm-tra-rồi-hành-động (check-then-act)** trên dữ liệu dùng chung: đọc một giá trị, quyết định, rồi ghi, với một khoảng trống ở giữa nơi ai đó khác có thể thay đổi nó.

# Common mistakes

- Giả định `x++` là một thao tác đơn, an toàn.
- Dùng `lock` của C# để bảo vệ dữ liệu dùng chung giữa nhiều server hoặc process.
- Khoá quá nhiều, khiến code chậm hoặc gây deadlock.
- "Sửa" race bằng `Thread.Sleep`.

# In practice

Trong web app, các race gây hại thường nằm ở database: đặt trùng, bán quá số lượng, đăng ký trùng. Ràng buộc unique, update có điều kiện và concurrency token của EF Core là những công cụ hằng ngày. Ở code giao diện, các response bất đồng bộ về sai thứ tự là phiên bản frontend của vấn đề này.

# Question: rc-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Race condition là gì? Giải thích vì sao `count++` từ nhiều thread có thể làm mất cập nhật.

## Answer
Race condition là lỗi mà kết quả phụ thuộc vào thời điểm của các thao tác chạy đồng thời trên dữ liệu dùng chung. `count++` không phải một bước nguyên tử: nó đọc giá trị, cộng một, và ghi lại. Nếu hai thread cùng đọc một giá trị, giả sử 41, trước khi bên nào ghi, cả hai ghi 42 và một lần tăng bị mất. Cách sửa là làm thao tác nguyên tử, ví dụ `Interlocked.Increment`, bảo vệ nó bằng lock để chỉ một thread chạy nó tại một thời điểm, hoặc tránh dùng chung dữ liệu hoàn toàn.

## Key points
- Kết quả phụ thuộc thời điểm truy cập đồng thời vào dữ liệu dùng chung
- `count++` là đọc, sửa, ghi
- Xen kẽ làm mất một cập nhật
- Cách sửa: thao tác nguyên tử, lock, hoặc không dùng chung

## Why it matters
Lỗi đồng thời rất khó tìm về sau; người phỏng vấn muốn biết bạn có phát hiện được chúng không.

# Question: rc-oversell
intent: Scenario
format: OpenEnded
difficulty: 3
parent: rc-explain

## Prompt
Một cửa hàng online thỉnh thoảng bán nhiều vé hơn số vé có. Code tải sự kiện, kiểm tra `if (event.Remaining > 0)`, giảm nó đi và gọi `SaveChanges`. Ứng dụng chạy trên ba server. Vì sao `lock` của C# không giải quyết được, và cái gì giải quyết được?

## Answer
Đây là race kiểu kiểm-tra-rồi-hành-động: hai request có thể cùng đọc `Remaining = 1`, cùng qua phép kiểm tra, và cùng lưu. `lock` của C# chỉ điều phối các thread trong một process, còn ở đây các request có thể tới các server khác nhau, nên nó không ngăn được sự chồng chéo. Cách sửa nằm ở database, nơi mọi server dùng chung. Các phương án: một câu lệnh nguyên tử như `UPDATE Events SET Remaining = Remaining - 1 WHERE Id = @id AND Remaining > 0` và kiểm tra có đúng một dòng bị ảnh hưởng; hoặc optimistic concurrency trong EF Core với row version, để lần lưu thứ hai thất bại với concurrency exception và được thử lại hoặc từ chối; hoặc một ràng buộc database như `CHECK (Remaining >= 0)` làm lưới an toàn cuối cùng.

## Key points
- Nhận ra kiểm-tra-rồi-hành-động
- `lock` chỉ trong một process, không xuyên server
- Update có điều kiện nguyên tử trong database
- Nhắc tới optimistic concurrency hoặc ràng buộc

## Why it matters
Một lỗi production thực tế cho thấy bạn hiểu state dùng chung thực sự nằm ở đâu.
