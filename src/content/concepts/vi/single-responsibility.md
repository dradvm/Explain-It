---
summary: Một class chỉ nên có một lý do để thay đổi: nó phục vụ một tác nhân hay một mối quan tâm. Tách theo lý do thay đổi giúp chỉnh sửa được giữ cục bộ và class nhỏ gọn.
---

# Lesson

**Nguyên lý Đơn trách nhiệm (Single Responsibility Principle)** (chữ S trong SOLID) thường được trích dẫn là "một class chỉ nên làm một việc". Phiên bản hữu ích hơn là: **một class chỉ nên có một lý do để thay đổi.**

"Lý do thay đổi" thường đến từ những người hoặc mối quan tâm khác nhau: quy tắc kế toán, bố cục báo cáo, schema database, nội dung email.

```csharp
public class InvoiceService
{
    public decimal CalculateTotal(Invoice invoice) { /* quy tắc thuế: phòng tài chính thay đổi */ }
    public string RenderPdf(Invoice invoice)       { /* bố cục: bộ phận thiết kế thay đổi */ }
    public void Save(Invoice invoice)              { /* SQL: thay đổi database ảnh hưởng tới đây */ }
    public void EmailCustomer(Invoice invoice)     { /* nội dung email: marketing thay đổi */ }
}
```

Bốn lý do thay đổi không liên quan dùng chung một class. Chỉnh bố cục có nguy cơ làm hỏng tính thuế, và mọi test đều cần database và email server.

Tách theo lý do thay đổi:

```csharp
public class InvoiceCalculator { public decimal Total(Invoice i) { /* ... */ } }
public class InvoicePdfRenderer { public byte[] Render(Invoice i) { /* ... */ } }
public class InvoiceRepository  { public Task SaveAsync(Invoice i) { /* ... */ } }
public class InvoiceMailer      { public Task SendAsync(Invoice i) { /* ... */ } }
```

Một service điều phối nhỏ có thể gọi chúng theo thứ tự.

### Đừng làm quá

SRP không phải "mỗi class một method". Tách code có độ gắn kết cao thành nhiều class tí hon làm logic phân tán và khó theo dõi hơn. Nếu hai phần luôn thay đổi cùng nhau vì cùng một lý do, chúng thuộc về nhau.

### Dấu hiệu class có quá nhiều trách nhiệm

- Tên kiểu `Manager`, `Helper` hay `Utils` với các method không liên quan.
- Nhiều phụ thuộc trong constructor.
- Những thay đổi không liên quan cứ rơi vào cùng một file và gây merge conflict.

# Common mistakes

- Hiểu SRP là "một class chỉ được có một method".
- Tách theo bước kỹ thuật thay vì theo lý do thay đổi.
- Trích định nghĩa mà không có ví dụ.

# In practice

SRP là nguyên lý bạn sẽ dùng nhiều nhất, thường mà không gọi tên: tách controller (HTTP), service (quy tắc nghiệp vụ) và truy cập dữ liệu, hoặc chia một service 1.000 dòng khi các tính năng không liên quan cứ va chạm trong đó.

# Question: srp-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Giải thích nguyên lý Đơn trách nhiệm kèm một ví dụ.

## Answer
Nguyên lý Đơn trách nhiệm nói một class chỉ nên có một lý do để thay đổi, nghĩa là nó phục vụ một mối quan tâm. Ví dụ, một `InvoiceService` vừa tính tổng, vừa render PDF, lưu vào database và gửi email cho khách có bốn lý do thay đổi, đến từ quy tắc tài chính, bố cục, schema và nội dung email. Một thay đổi bố cục có thể làm hỏng logic thuế, và test bất cứ thứ gì cũng cần database. Tách nó thành `InvoiceCalculator`, `InvoicePdfRenderer`, `InvoiceRepository` và `InvoiceMailer` giữ mỗi thay đổi cục bộ và mỗi class dễ test. Nó không có nghĩa là mỗi class một method; code thay đổi cùng nhau thì ở cùng nhau.

## Key points
- Một lý do thay đổi, không phải một method
- Một ví dụ cụ thể có nhiều lý do
- Lợi ích: thay đổi cục bộ, dễ test hơn
- Cảnh báo việc tách quá mức

## Why it matters
Nguyên lý SOLID được hỏi nhiều nhất với fresher.

# Question: srp-judge
intent: Design
format: OpenEnded
difficulty: 3
parent: srp-explain

## Prompt
Một đồng đội tách class `UserRegistration` 40 dòng thành tám class mỗi class năm dòng, viện dẫn SRP. Đó có phải là cải thiện không? Bạn quyết định thế nào?

## Answer
Không hẳn. SRP là về lý do thay đổi, không phải kích thước. Nếu 40 dòng đó đều phục vụ một mối quan tâm, đăng ký người dùng, và luôn thay đổi cùng nhau, thì tách thành tám class sẽ rải một phần logic ra tám file, thêm phần nối dây, và khó theo dõi hơn mà không khiến thay đổi nào cục bộ hơn. Tôi sẽ hỏi điều gì khiến mỗi phần thay đổi. Nếu, giả sử, quy tắc hash mật khẩu, email chào mừng và code lưu trữ thay đổi vì những lý do khác nhau và vào những thời điểm khác nhau, thì tách chúng ra là đáng. Nếu chúng đều thay đổi cùng nhau, class ban đầu vốn đã có độ gắn kết cao. Phép thử là một thay đổi thực tế có chạm tới ít chỗ hơn sau khi tách không.

## Key points
- SRP là về lý do thay đổi, không phải kích thước class
- Tách quá mức làm phân tán logic có độ gắn kết cao
- Quyết định bằng cách hỏi cái gì thay đổi độc lập
- Phép thử: một thay đổi thực tế có chạm ít chỗ hơn không

## Why it matters
Cho thấy khả năng đánh giá thay vì áp dụng quy tắc máy móc.
