---
summary: String trong .NET không bao giờ thay đổi được sau khi tạo. Mọi "chỉnh sửa" đều tạo ra một string mới, đó là lý do dựng văn bản trong vòng lặp cần StringBuilder.
---

# Lesson

`string` là kiểu tham chiếu, nhưng nó **bất biến (immutable)**: một khi đã tạo, các ký tự của nó không bao giờ thay đổi. Các method trông như sửa string thực ra trả về một string mới.

```csharp
var name = "lan";
name.ToUpper();          // trả về "LAN", rồi bị bỏ đi
Console.WriteLine(name); // lan
name = name.ToUpper();   // giờ name trỏ tới string mới
```

### Vì sao bất biến?

- **An toàn:** string bạn truyền vào một method không thể bị thay đổi sau lưng bạn, và string có thể dùng chung thoải mái giữa các thread.
- **Key cho hash:** hash code của string không bao giờ đổi, nên string là key an toàn cho dictionary.
- **Interning:** các literal giống nhau có thể dùng chung một instance, tiết kiệm bộ nhớ.

### Cái giá: nối chuỗi trong vòng lặp

```csharp
// Chậm: mỗi lần += tạo một string mới dài hơn và sao chép mọi thứ trước đó
string csv = "";
foreach (var row in rows)
    csv += row + "\n";        // tổng cộng sao chép O(n²) ký tự

// Nhanh: StringBuilder giữ một bộ đệm có thể mở rộng
var sb = new StringBuilder();
foreach (var row in rows)
    sb.AppendLine(row);
string result = sb.ToString();
```

Với 10.000 dòng, phiên bản đầu sao chép string ngày càng dài 10.000 lần. `StringBuilder` nối vào một bộ đệm và chỉ dựng string cuối cùng một lần.

### Khi nào `+` là ổn

Vài phép nối, hoặc nội suy như `$"{first} {last}"`, là hoàn toàn ổn; trình biên dịch xử lý hiệu quả. Để nối một collection, `string.Join(",", items)` là đơn giản nhất.

# Common mistakes

- Gọi `s.Trim()` hoặc `s.Replace(...)` mà không gán kết quả.
- Dùng `+=` để dựng string lớn trong vòng lặp.
- Thay mọi dấu `+` bằng `StringBuilder`, khiến code đơn giản khó đọc hơn mà không được gì.

# In practice

Bạn gặp điều này khi sinh CSV hoặc HTML, dựng thông điệp log, hoặc ghép câu SQL (nơi bạn nên dùng tham số thay thế). Phần lớn code chỉ dùng nội suy và `string.Join`; `StringBuilder` dành cho vòng lặp dựng một string lớn.

# Question: str-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
String bất biến trong C# nghĩa là gì? Vì sao bạn dùng `StringBuilder`?

## Answer
Nó nghĩa là nội dung của một object string không bao giờ thay đổi được sau khi tạo. Các method như `ToUpper`, `Replace` hay `+` trả về string mới và để nguyên bản gốc. Điều đó khiến string an toàn khi dùng chung và khi làm key cho dictionary. Mặt trái là dựng một string lớn từng mảnh, ví dụ dùng `+=` trong vòng lặp, sẽ tạo string mới và sao chép mọi ký tự trước đó ở mỗi bước, tốn O(n²). `StringBuilder` giữ một bộ đệm có thể thay đổi và mở rộng, nên việc nối rẻ, và bạn tạo string cuối cùng một lần bằng `ToString()`. Với vài phép nối, `+` thông thường hay nội suy là ổn.

## Key points
- Nội dung không bao giờ đổi; các thao tác trả về string mới
- Lợi ích: dùng chung an toàn, hash code ổn định
- `+=` trong vòng lặp sao chép lặp đi lặp lại
- `StringBuilder` nối vào một bộ đệm
- Nối chuỗi thông thường ổn với trường hợp nhỏ

## Why it matters
Câu hỏi .NET kinh điển cho fresher, đồng thời kiểm tra trực giác về Big-O.

# Question: str-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 1

## Prompt
Đoạn này in ra gì?

```csharp
string s = "  hello  ";
s.Trim();
s.ToUpper();
Console.WriteLine($"[{s}]");
```

## Choices
- [x] `[  hello  ]` :: `Trim` và `ToUpper` trả về string mới, và cả hai kết quả đều bị bỏ đi.
- [ ] `[HELLO]` :: Cần viết `s = s.Trim().ToUpper();`.
- [ ] `[hello]` :: Kết quả đã trim không bao giờ được gán lại cho `s`.

## Answer
Nó in ra `[  hello  ]`. String là bất biến, nên `Trim()` và `ToUpper()` trả về string mới, mà code này bỏ qua. Viết `s = s.Trim().ToUpper();` để giữ kết quả.

## Key points
- Các method của string trả về string mới
- Kết quả phải được gán lại

## Why it matters
Một trong những lỗi thực tế phổ biến nhất với string.
