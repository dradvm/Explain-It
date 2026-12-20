---
summary: Code bất đồng bộ cho phép một thread làm việc khác trong lúc chờ I/O. async/await là cách C# cho phép bạn viết điều đó mà không cần callback.
---

# Lesson

Phần lớn thời gian chờ trong chương trình thực tế là **I/O**: một truy vấn database, một lời gọi HTTP, đọc file. Trong lúc chờ, CPU không có gì để làm. Code đồng bộ bắt thread ngồi chờ; code **bất đồng bộ** trả thread lại để nó làm việc khác, và tiếp tục khi có kết quả.

### `await` thực sự làm gì

```csharp
public async Task<User> GetUserAsync(int id)
{
    var json = await _http.GetStringAsync($"/users/{id}"); // thread được giải phóng ở đây
    return JsonSerializer.Deserialize<User>(json)!;        // tiếp tục khi response về
}
```

Khi chạy tới `await` trên một thao tác chưa xong, method trả về một `Task` chưa hoàn thành cho nơi gọi và thread được giải phóng. Khi thao tác hoàn tất, phần còn lại của method chạy tiếp, có thể trên một thread khác.

`await` **không** tạo thread mới và không làm code chạy song song. Nó là chuyện không chặn thread trong lúc chờ.

### Vì sao quan trọng ở server

Server ASP.NET Core có một pool thread giới hạn. Nếu mỗi request chặn một thread trong 200 ms gọi database, server sẽ hết thread khi tải cao. Với async, cùng một thread phục vụ các request khác trong lúc chờ, nên server xử lý được nhiều request đồng thời hơn hẳn với cùng phần cứng.

### Bất đồng bộ và song song

- **Bất đồng bộ (asynchronous):** bắt đầu một thao tác, không chặn trong lúc chờ. Phù hợp cho I/O.
- **Song song (parallel):** thực hiện nhiều phép tính nặng CPU cùng lúc trên nhiều nhân. Phù hợp cho việc tính toán. `Task.Run` và `Parallel.For` là công cụ chạy song song.

### Chạy cùng lúc các lời gọi độc lập

```csharp
var userTask = GetUserAsync(id);
var ordersTask = GetOrdersAsync(id);
await Task.WhenAll(userTask, ordersTask); // hai lần chờ chồng lên nhau
```

### Đừng chặn trên code async

Gọi `.Result` hoặc `.Wait()` trên một task sẽ chặn thread, làm mất lợi ích và có thể gây deadlock ở một số môi trường. Hãy "async từ đầu đến cuối" trên toàn chuỗi gọi.

# Common mistakes

- Nghĩ rằng `async` khiến code chạy trên thread nền.
- Chặn bằng `.Result` hoặc `.Wait()` thay vì await.
- Dùng `async void` ngoài event handler: nơi gọi không bắt được exception.
- Await lần lượt các lời gọi độc lập trong khi có thể chạy chồng lên nhau bằng `Task.WhenAll`.

# In practice

Trong web API, các action của controller có đụng tới database hay service khác nên là `async` và await các method `ToListAsync`, `SaveChangesAsync` của EF Core và các method của `HttpClient`. Trong giao diện, async giữ cho màn hình phản hồi trong lúc tải dữ liệu. Việc nặng CPU, như resize ảnh, không nhanh hơn nhờ async; đó là việc của xử lý song song hoặc background worker.

# Question: aa-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
async/await giải quyết vấn đề gì? `await` có tạo thread mới không?

## Answer
async/await giải quyết vấn đề thread ngồi không trong lúc chờ I/O, như một truy vấn database hay lời gọi HTTP. Khi code await một thao tác chưa xong, method trả quyền điều khiển về nơi gọi và thread được giải phóng để làm việc khác; khi thao tác hoàn tất, method chạy tiếp. `await` không tạo thread mới. Nó là chuyện không chặn trong lúc chờ, không phải chạy song song. Ở server, điều này cho phép một pool thread giới hạn xử lý được nhiều request đồng thời hơn hẳn.

## Key points
- Nhắm vào việc chờ I/O, không phải việc tính toán CPU
- Thread được giải phóng tại `await` và method tiếp tục sau đó
- `await` không tạo thread
- Lợi ích: khả năng mở rộng ở server, phản hồi nhanh ở giao diện

## Mistakes
- Nói rằng async "chạy code ở nền" hoặc "làm nó nhanh hơn"

## Why it matters
Gần như buổi phỏng vấn backend .NET nào cũng chạm tới async; đây là nền tảng cho mọi câu hỏi tiếp theo.

# Question: aa-sequential
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Endpoint này mất khoảng 600 ms: mỗi lời gọi chừng 300 ms. Bạn làm nó nhanh hơn thế nào mà không thay đổi hai service?

```csharp
var profile = await _profiles.GetAsync(userId);  // ~300 ms
var orders  = await _orders.GetRecentAsync(userId); // ~300 ms
return new Dashboard(profile, orders);
```

## Answer
Hai lời gọi độc lập với nhau, nhưng lời gọi thứ hai chỉ bắt đầu sau khi lời gọi thứ nhất xong, nên thời gian chờ cộng dồn. Hãy bắt đầu cả hai trước khi await cái nào, rồi await chúng cùng nhau:

```csharp
var profileTask = _profiles.GetAsync(userId);
var ordersTask  = _orders.GetRecentAsync(userId);
await Task.WhenAll(profileTask, ordersTask);
return new Dashboard(profileTask.Result, ordersTask.Result);
```

Giờ hai lần chờ chồng lên nhau và endpoint mất khoảng 300 ms. Đọc `.Result` ở đây là an toàn vì cả hai task đã hoàn tất. Một lưu ý: nếu hai service dùng chung một `DbContext` của EF Core, chúng không được chạy đồng thời, vì `DbContext` không thread-safe.

## Key points
- Nhận ra các lời gọi độc lập nhưng chạy lần lượt
- Bắt đầu cả hai task trước khi await
- Dùng `Task.WhenAll`
- Nêu một lưu ý như `DbContext` dùng chung

## Why it matters
Cho thấy bạn hiểu `await` ảnh hưởng tới thời gian thế nào, không chỉ cú pháp.

# Question: aa-deadlock
intent: Debugging
format: OpenEnded
difficulty: 3
parent: aa-explain

## Prompt
Một đồng nghiệp gọi `GetUserAsync(id).Result` trong một method đồng bộ "vì method này không thể là async". Vì sao đây là vấn đề, và bạn đề xuất gì?

## Answer
`.Result` chặn thread đang gọi cho đến khi task xong, làm mất hết lợi ích của async: thread không làm gì trong lúc chờ. Khi tải cao ở server, điều này gây cạn kiệt thread pool. Ở các môi trường có synchronization context, như ASP.NET cũ hay ứng dụng giao diện desktop, nó có thể gây deadlock: thread bị chặn chính là thread mà method async cần để chạy tiếp. Nó còn bọc exception trong `AggregateException`. Cách sửa là biến method gọi thành async luôn và await nó, "async từ dưới lên trên". Nếu thực sự cần một API đồng bộ, hãy cung cấp một bản triển khai đồng bộ thật thay vì chặn trên bản async.

## Key points
- `.Result` chặn thread và làm mất lợi ích
- Cạn kiệt thread pool khi tải cao
- Có thể deadlock khi có synchronization context
- Sửa: async từ dưới lên trên

## Why it matters
Sync-over-async là một sự cố production kinh điển trong các service .NET.
