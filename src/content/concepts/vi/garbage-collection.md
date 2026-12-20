---
summary: Garbage collector của .NET giải phóng các object không còn gì tham chiếu tới. Nó làm việc theo thế hệ (generation) vì phần lớn object chết sớm. Nó lo bộ nhớ, nhưng không lo file, kết nối hay các tài nguyên khác.
---

# Lesson

Trong C#, bạn tạo object bằng `new` nhưng không bao giờ giải phóng chúng. **Garbage collector (GC)** làm việc đó tự động.

### Cách nó quyết định giải phóng cái gì

GC bắt đầu từ các **root**: biến cục bộ trên các stack frame đang hoạt động, trường static, thanh ghi CPU. Nó đi theo mọi tham chiếu từ đó và đánh dấu mọi object nó tới được. Thứ gì không tới được là **rác (garbage)** và bộ nhớ của nó có thể được thu hồi. Sau đó nó dồn các object còn sống lại để tránh phân mảnh.

Một object không được giải phóng ngay đúng lúc nó ra khỏi phạm vi; nó trở nên *đủ điều kiện*, và GC thu hồi nó ở một lần thu gom nào đó sau này.

### Thế hệ

Phần lớn object sống ngắn (một string tạm, DTO của một request), trong khi một số ít sống suốt ứng dụng (cache, singleton). GC tận dụng điều này:

- **Gen 0:** object mới. Thu gom thường xuyên và nhanh.
- **Gen 1:** sống sót qua một lần thu gom. Vùng đệm giữa trẻ và già.
- **Gen 2:** object sống lâu. Hiếm khi thu gom, tốn kém hơn.
- **Large Object Heap:** object từ khoảng 85 KB trở lên, thu gom cùng gen 2.

Object sống sót được đẩy lên thế hệ tiếp theo, nên GC chủ yếu quét phần heap nhỏ, trẻ.

### Rò rỉ bộ nhớ vẫn xảy ra

GC giải phóng object không tới được. Nếu một thứ bạn quên vẫn tham chiếu tới object, nó vẫn sống:

- Một danh sách static hoặc cache chỉ tăng lên mãi.
- Event handler: `publisher.Changed += subscriber.OnChanged;` giữ subscriber sống lâu như publisher, trừ khi bạn huỷ đăng ký.

### Không dành cho tài nguyên khác

GC chỉ quản lý **bộ nhớ**. File handle, kết nối database và socket phải được giải phóng kịp thời bằng `Dispose`, thường qua `using`, thay vì chờ một lần thu gom có thể đến rất muộn.

# Common mistakes

- Nghĩ object được giải phóng ngay khi biến ra khỏi phạm vi.
- Gọi `GC.Collect()` để "sửa" bộ nhớ; nó thường làm hiệu năng tệ hơn.
- Tin rằng không thể rò rỉ bộ nhớ trong .NET.
- Trông cậy vào GC để đóng file hay kết nối.

# In practice

Bạn hiếm khi tinh chỉnh GC. Điều quan trọng là không giữ tham chiếu lâu hơn cần thiết (cache không giới hạn, collection static, đăng ký event), tránh cấp phát không cần thiết ở các đoạn code chạy nhiều, và dispose tài nguyên bằng `using`.

# Question: gc-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Garbage collection trong .NET hoạt động thế nào, và vì sao nó dùng thế hệ?

## Answer
Garbage collector định kỳ tìm các object không còn tới được. Nó bắt đầu từ các root, như biến cục bộ trong các method đang chạy và trường static, đi theo mọi tham chiếu, và đánh dấu mọi thứ tới được; phần còn lại là rác và bộ nhớ của chúng được thu hồi, còn các object sống sót được dồn lại. Nó dùng thế hệ vì phần lớn object chết sớm: object mới vào thế hệ 0, được thu gom thường xuyên và rẻ, còn object sống sót được đẩy lên thế hệ 1 và 2, ít được thu gom hơn. Nhờ vậy phần lớn lần thu gom chỉ quét một phần nhỏ của heap. GC chỉ quản lý bộ nhớ; file và kết nối vẫn cần `Dispose`.

## Key points
- Khả năng tới được từ root quyết định cái gì là rác
- Đánh dấu, thu hồi, dồn lại
- Gen 0, 1, 2 vì phần lớn object chết sớm
- Chỉ bộ nhớ, không phải tài nguyên khác

## Why it matters
Phổ biến với vị trí .NET và là cửa ngõ dẫn tới câu hỏi về `IDisposable`.

# Question: gc-leak
intent: Debugging
format: OpenEnded
difficulty: 3
parent: gc-explain

## Prompt
Bộ nhớ của một service chạy lâu cứ tăng mãi cho đến khi nó khởi động lại. Bạn tìm thấy `private static readonly Dictionary<string, Report> _cache = new();` mà mỗi request đều thêm báo cáo vào và không bao giờ xoá. Vì sao GC không giải phóng chúng, và bạn sẽ sửa thế nào?

## Answer
GC chỉ giải phóng object không tới được. Dictionary static là một root sống suốt process và giữ tham chiếu tới mọi báo cáo từng được thêm vào, nên tất cả đều vẫn tới được và không bao giờ được thu gom: rò rỉ bộ nhớ dù có garbage collection. Cách sửa là giới hạn cache: dùng `IMemoryCache` với thời hạn hết hạn và giới hạn kích thước để các mục cũ bị loại bỏ, hoặc xoá mục khi không còn cần. Tôi cũng sẽ kiểm tra xem có thực sự cần cache không, và đo bộ nhớ bằng profiler hoặc `dotnet-counters` để xác nhận đã sửa được.

## Key points
- Trường static là root, nên mọi thứ được tham chiếu đều sống
- Tăng không giới hạn là rò rỉ
- Dùng cache có hết hạn, giới hạn kích thước
- Đo để xác nhận

## Why it matters
Cho thấy bạn hiểu "GC lo bộ nhớ" có giới hạn.
