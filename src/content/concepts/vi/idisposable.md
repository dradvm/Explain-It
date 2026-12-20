---
summary: IDisposable giải phóng các tài nguyên mà garbage collector không quản lý, như file, kết nối và socket, vào thời điểm bạn kiểm soát. Câu lệnh using đảm bảo Dispose được chạy, kể cả khi có exception.
---

# Lesson

Garbage collector rồi cũng sẽ giải phóng bộ nhớ. Nhưng một file handle, một kết nối database hay một network socket là tài nguyên khan hiếm phải được giải phóng **ngay**, không phải lúc nào GC chạy lần tới. `IDisposable` là hợp đồng cho việc đó: một method, `Dispose()`.

### `using` đảm bảo dọn dẹp

```csharp
using (var reader = new StreamReader("data.csv"))
{
    var header = reader.ReadLine();
} // reader.Dispose() chạy ở đây, kể cả khi ReadLine throw

// Dạng hiện đại: được dispose ở cuối phạm vi bao quanh
using var connection = new SqlConnection(connectionString);
await connection.OpenAsync();
```

Trình biên dịch biến `using` thành một `try/finally` gọi `Dispose`. Không có nó, một exception xảy ra giữa lúc mở và đóng sẽ làm rò rỉ tài nguyên.

### Điều gì xảy ra nếu bạn quên

File vẫn bị khoá, hoặc kết nối không được trả về **connection pool**. Khi tải cao, pool cạn kiệt và các request bắt đầu thất bại vì timeout, một sự cố production kinh điển.

Các kiểu cần đóng bất đồng bộ implement `IAsyncDisposable`; dùng `await using`.

### Tự implement

Nếu class của bạn giữ các trường disposable, nó nên implement `IDisposable` và dispose chúng:

```csharp
public sealed class ReportWriter : IDisposable
{
    private readonly StreamWriter _writer;
    public ReportWriter(string path) => _writer = new StreamWriter(path);
    public void Write(string line) => _writer.WriteLine(line);
    public void Dispose() => _writer.Dispose();
}
```

"Dispose pattern" đầy đủ kèm finalizer chỉ cần khi một class trực tiếp sở hữu handle unmanaged thô, điều này hiếm.

### Ai dispose?

Ai tạo object thì sở hữu và dispose nó. Trong ASP.NET Core, object do DI container tạo, như `DbContext`, được dispose **bởi container** khi hết vòng đời; đừng tự dispose các service được inject.

# Common mistakes

- Quên `using` với kết nối, stream hoặc reader.
- Dispose một object không phải do bạn tạo, như `DbContext` được inject.
- Tạo và dispose một `HttpClient` mới cho mỗi request, có thể làm cạn socket; hãy dùng `IHttpClientFactory` hoặc một instance dùng chung.
- Nghĩ `Dispose` giải phóng bộ nhớ của object; nó giải phóng tài nguyên, còn GC vẫn là bên giải phóng bộ nhớ.

# In practice

Bạn sẽ viết `using` cho stream, reader và kết nối database thủ công, và dùng `IHttpClientFactory` cho HTTP. Object do framework quản lý được dispose giúp bạn, miễn là bạn để DI sở hữu chúng.

# Question: disp-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Vì sao cần `IDisposable` nếu .NET đã có garbage collector? `using` làm gì?

## Answer
Garbage collector chỉ quản lý bộ nhớ, và nó chạy vào thời điểm không đoán trước được. Các tài nguyên như file handle, kết nối database và socket có hạn và phải được giải phóng ngay khi dùng xong, không phải lúc nào GC tình cờ chạy. `IDisposable` cung cấp method `Dispose` giải phóng chúng một cách xác định. Câu lệnh `using` tự động gọi `Dispose` ở cuối khối hoặc phạm vi; trình biên dịch biến nó thành `try/finally`, nên `Dispose` chạy kể cả khi có exception. Không có nó, một lỗi có thể khiến file bị khoá hoặc kết nối không về lại pool.

## Key points
- GC chỉ lo bộ nhớ, vào lúc không đoán trước được
- Tài nguyên khan hiếm cần giải phóng kịp thời
- `Dispose` giải phóng chúng một cách xác định
- `using` là try/finally luôn gọi `Dispose`

## Why it matters
Nối câu hỏi về GC với một nguyên nhân thực tế gây sự cố production.

# Question: disp-pool
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Khi tải cao, một API bắt đầu lỗi với "Timeout expired. The timeout period elapsed prior to obtaining a connection from the pool." Một helper mở `SqlConnection` bằng `new` và `Open()`, chạy truy vấn, trả về kết quả, nhưng không bao giờ đóng kết nối. Giải thích chuyện gì đang xảy ra.

## Answer
Kết nối được lấy từ một connection pool có giới hạn và được trả lại khi bị dispose hoặc đóng. Helper không bao giờ dispose kết nối của nó, nên mỗi lần gọi giữ một kết nối đang được mượn cho đến khi garbage collector cuối cùng finalize nó, việc này có thể rất lâu. Khi tải cao, mọi kết nối trong pool bị dùng hết, và request mới phải chờ một kết nối cho đến khi timeout. Cách sửa là bọc kết nối, cùng command và reader của nó, trong `using` hoặc `await using`, để chúng được trả về pool ngay khi truy vấn xong, kể cả khi có exception.

## Key points
- Kết nối đến từ một pool có giới hạn
- Không dispose khiến chúng bị giữ lại
- Pool cạn khi tải cao và request bị timeout
- Sửa bằng `using`, vốn cũng xử lý cả trường hợp exception

## Why it matters
Một sự cố thực tế rất phổ biến chứng minh giá trị thực tế của `using`.
