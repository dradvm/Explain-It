---
summary: Stack trace liệt kê chuỗi lời gọi method dẫn tới một exception. Đọc nó từ trên xuống cho bạn biết cái gì hỏng, hỏng ở đâu, và code đã đi tới đó bằng cách nào.
---

# Lesson

Khi một exception không được xử lý, .NET in ra kiểu, thông điệp và **stack trace** của nó: các method đang nằm trên call stack khi nó bị throw, mới nhất ở trên cùng.

```text
System.NullReferenceException: Object reference not set to an instance of an object.
   at Shop.Services.InvoiceService.BuildLine(OrderItem item) in InvoiceService.cs:line 42
   at Shop.Services.InvoiceService.Build(Order order) in InvoiceService.cs:line 18
   at Shop.Controllers.InvoicesController.Get(Int32 id) in InvoicesController.cs:line 27
   at lambda_method12(Closure, Object, Object[])
   at Microsoft.AspNetCore.Mvc.Infrastructure...
```

### Cách đọc

1. **Kiểu và thông điệp:** cái gì đã sai. `NullReferenceException` nghĩa là có thứ gì đó là `null` khi bạn dùng nó.
2. **Frame trên cùng trong code của bạn:** nó xảy ra ở đâu. Ở đây là dòng 42 của `BuildLine`.
3. **Các frame bên dưới:** bạn đi tới đó bằng cách nào. `Get` gọi `Build`, `Build` gọi `BuildLine`.
4. **Các frame của framework** (`Microsoft.AspNetCore...`) là phần đường ống; bỏ qua chúng cho đến khi tới namespace của chính bạn.

Nếu có **inner exception**, hãy đọc cả nó: exception bên ngoài thường chỉ bọc nguyên nhân thật, như một `DbUpdateException` bọc lỗi SQL về một ràng buộc bị vi phạm.

### Từ trace tới nguyên nhân

Trace cho bạn biết *ở đâu*, không phải *vì sao*. Ở dòng 42, hãy hỏi những giá trị nào trên dòng đó có thể null, rồi tìm xem giá trị đó đến từ đâu. Thường nguyên nhân gốc nằm sâu hơn trong trace, ví dụ một dòng đơn hàng được tải mà không kèm `Product`.

### Một vòng debug có hệ thống

1. Tái hiện vấn đề một cách ổn định.
2. Đọc lỗi và stack trace.
3. Đưa ra giả thuyết về nguyên nhân.
4. Kiểm chứng bằng debugger (breakpoint, xem biến) hoặc một dòng log.
5. Sửa nguyên nhân gốc, rồi thêm một test để nó không tái phát.

# Common mistakes

- Chỉ đọc thông điệp rồi đoán, không nhìn số dòng.
- Dừng ở frame framework đầu tiên thay vì tìm code của chính mình.
- Bỏ qua inner exception.
- Sửa triệu chứng (thêm kiểm tra null) mà không hỏi vì sao giá trị lại null.

# In practice

Lỗi production đến với bạn dưới dạng stack trace trong log. Đi nhanh từ trace tới dòng code tới nguyên nhân là một trong những kỹ năng junior được đánh giá cao nhất, và người phỏng vấn có thể đưa bạn một trace và hỏi bạn sẽ kiểm tra gì đầu tiên.

# Question: st-read
intent: Debugging
format: OpenEnded
difficulty: 1

## Prompt
Dùng stack trace trong bài học, cái gì đã hỏng, ở đâu, và bạn sẽ kiểm tra gì đầu tiên?

## Answer
Một `NullReferenceException` đã bị throw, nghĩa là một tham chiếu nào đó là `null` khi được dùng. Frame đầu tiên trong code của chúng ta là `InvoiceService.BuildLine` ở dòng 42, được gọi từ `Build` ở dòng 18, được gọi từ action `Get` của controller ở dòng 27. Tôi sẽ mở dòng 42 và xem mọi phép truy cập thành viên trên đó, ví dụ `item.Product.Price`, để biết giá trị nào có thể null. Sau đó tôi lần theo giá trị đó đến từ đâu, chẳng hạn truy vấn trong `Build` có tải `Product` cho mỗi dòng đơn hàng không, và sửa nguyên nhân thay vì chỉ thêm kiểm tra null.

## Key points
- Nêu kiểu exception và ý nghĩa của nó
- Tìm frame trên cùng trong code của mình và số dòng
- Giải thích chuỗi lời gọi
- Tìm nguyên nhân gốc, không chỉ thêm kiểm tra null

## Why it matters
Debug từ trace là kỹ năng hằng ngày mà người phỏng vấn có thể kiểm tra trực tiếp.

# Question: st-inner
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một lần lưu thất bại với `DbUpdateException: An error occurred while saving the entity changes. See the inner exception for details.` Bước tiếp theo tốt nhất là gì?

## Choices
- [ ] Bọc `SaveChanges` trong try/catch và bỏ qua lỗi :: Việc đó che giấu lỗi; dữ liệu bị mất trong im lặng.
- [x] Đọc inner exception, thứ thường chứa lỗi database, như vi phạm ràng buộc unique :: Đúng. Exception bên ngoài chỉ là lớp bọc; nguyên nhân nằm bên trong.
- [ ] Khởi động lại database server :: Không có gì cho thấy server bị sập.

## Answer
Đọc inner exception. `DbUpdateException` là lớp bọc; inner exception thường chứa lỗi database thật, như trùng khoá hay vi phạm khoá ngoại, cho bạn biết cần sửa gì.

## Key points
- Exception bên ngoài thường bọc nguyên nhân
- Inner exception chứa lỗi database

## Why it matters
Cho thấy bạn biết thông tin thật nằm ở đâu.
