---
summary: Khi bật nullable reference types, string nghĩa là "không bao giờ được null" và string? nghĩa là "có thể null", và trình biên dịch cảnh báo trước khi bạn truy cập một thứ có thể là null.
---

# Lesson

`NullReferenceException` là lỗi lúc chạy phổ biến nhất trong C#. **Nullable reference types** (bật mặc định trong project mới qua `<Nullable>enable</Nullable>`) cho phép trình biên dịch bắt phần lớn chúng trước khi code chạy.

```csharp
string name = "Lan";     // không bao giờ được null
string? nickname = null; // có thể null

Console.WriteLine(name.Length);      // ổn
Console.WriteLine(nickname.Length);  // cảnh báo: có thể truy cập null

if (nickname is not null)
    Console.WriteLine(nickname.Length); // không cảnh báo: trình biên dịch đã theo dõi phép kiểm tra
```

Đây **chỉ là chú thích lúc biên dịch**: lúc chạy `string` và `string?` là cùng một kiểu, và không gì ngăn được null đến từ bên ngoài (JSON, database, thư viện không có chú thích). Hãy coi trọng cảnh báo và vẫn validate input ở ranh giới.

### Các toán tử hữu ích

```csharp
int length = nickname?.Length ?? 0;  // ?. trả về null thay vì throw; ?? cung cấp giá trị mặc định
nickname ??= "friend";               // chỉ gán nếu đang null
var user = FindUser(id) ?? throw new KeyNotFoundException($"User {id}");
string forced = nickname!;           // ! nghĩa là "tin tôi đi": dùng hạn chế
```

### Kiểu giá trị thì khác

`int` không bao giờ null được. `int?` là cách viết tắt của `Nullable<int>`, một kiểu thật lúc chạy có `HasValue` và `Value`, hữu ích cho số tuỳ chọn như cột database cho phép null.

### Thiết kế với nó

- Chỉ để một tham chiếu nullable khi "không có giá trị" là trường hợp thật, có ý nghĩa.
- Trả về `T?` hoặc dùng mẫu `TryGet` cho "không tìm thấy".
- Bắt buộc các giá trị thiết yếu trong constructor, hoặc dùng property `required`, để object không bao giờ bị tạo dở dang.

# Common mistakes

- Tắt cảnh báo bằng `!` ở khắp nơi thay vì sửa thiết kế.
- Nghĩ `string` non-nullable được đảm bảo không null lúc chạy.
- Nhầm `int?` (kiểu `Nullable<int>` thật) với `string?` (một chú thích).
- Tắt tính năng vì làn sóng cảnh báo ban đầu.

# In practice

Project .NET mới bật sẵn tính năng này. EF Core dùng các chú thích để quyết định cột có cho phép null không, và ASP.NET Core coi property non-nullable trên model request là bắt buộc.

# Question: nrt-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Nullable reference types thay đổi gì trong C#? `string?` nghĩa là gì, và nó có thay đổi gì lúc chạy không?

## Answer
Nullable reference types cho phép bạn khai báo một tham chiếu có thể null hay không: `string` nghĩa là không bao giờ được null và `string?` nghĩa là null là giá trị hợp lệ. Trình biên dịch khi đó theo dõi trạng thái null và cảnh báo khi bạn có thể truy cập null, hoặc gán null cho tham chiếu non-nullable, nên nhiều `NullReferenceException` được bắt lúc biên dịch. Đây chỉ là tính năng lúc biên dịch: lúc chạy `string` và `string?` là cùng một kiểu, và giá trị từ bên ngoài, như JSON hay database, vẫn có thể null, nên input vẫn cần validate. Điều đó khác với `int?`, vốn là kiểu thật lúc chạy `Nullable<int>`.

## Key points
- `string` và `string?` thể hiện ý định
- Trình biên dịch cảnh báo khi có thể truy cập null
- Chỉ lúc biên dịch, không thay đổi lúc chạy
- Dữ liệu từ bên ngoài vẫn có thể null
- `int?` là một kiểu khác, thật lúc chạy

## Why it matters
Code C# hiện đại được viết với tính năng này bật; người phỏng vấn mong bạn biết nó.

# Question: nrt-operators
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
`customer` không null, nhưng `customer.Address` là null. Đoạn này in ra gì?

```csharp
string city = customer.Address?.City ?? "Unknown";
Console.WriteLine(city);
```

## Choices
- [x] `Unknown` :: `?.` trả về null vì `Address` là null, và `??` thay null bằng giá trị mặc định.
- [ ] Một dòng trống :: `??` cung cấp "Unknown" thay cho null.
- [ ] Nó throw `NullReferenceException` :: `?.` dừng lại trước khi truy cập `City` trên `Address` null.

## Answer
Nó in ra `Unknown`. Toán tử null-conditional `?.` trả về null thay vì throw khi `Address` là null, và toán tử null-coalescing `??` thay null đó bằng `"Unknown"`.

## Key points
- `?.` ngắt mạch thành null
- `??` cung cấp giá trị mặc định

## Why it matters
Các toán tử này xuất hiện trong hầu hết codebase C# thực tế.
