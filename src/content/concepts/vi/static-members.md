---
summary: Thành viên instance thuộc về từng object; thành viên static thuộc về chính class và được mọi nơi dùng chung. Static rất tốt cho helper không có state và nguy hiểm với state dùng chung có thể thay đổi.
---

# Lesson

```csharp
public class Counter
{
    public static int TotalCreated;   // một giá trị dùng chung cho cả chương trình
    public int Count;                  // mỗi object Counter một giá trị

    public Counter() => TotalCreated++;
    public void Increment() => Count++;
}

var a = new Counter();
var b = new Counter();
a.Increment();
Console.WriteLine($"{a.Count} {b.Count} {Counter.TotalCreated}"); // 1 0 2
```

- **Thành viên instance** (`Count`, `Increment`) thuộc về một object cụ thể. Mỗi object có bản sao trường instance riêng.
- **Thành viên static** (`TotalCreated`) thuộc về kiểu. Có đúng một bản sao, truy cập qua tên class, và nó sống suốt ứng dụng.

Method static không có `this`, nên không thể dùng trực tiếp trường instance. Một **static class** không thể khởi tạo và chỉ chứa thành viên static, như `Math` hay nơi chứa extension method.

### Cách dùng static tốt

- Helper thuần không cần state: `Math.Max`, `string.IsNullOrEmpty`, một hàm `Slug.FromTitle(...)`.
- Hằng số và factory method: `TimeSpan.FromMinutes(5)`.
- Extension method.

### Cách dùng static rủi ro

- **State dùng chung có thể thay đổi:** một trường static thực chất là biến toàn cục. Trong web app, nó được dùng chung bởi mọi request và mọi người dùng cùng lúc, nên gây race condition và rò rỉ dữ liệu giữa người dùng.
- **Phụ thuộc ẩn:** code gọi thẳng `EmailHelper.Send(...)` không thể test mà không gửi email, và bạn không thể thay implementation. Hãy inject một `IEmailSender`.

# Common mistakes

- Lưu dữ liệu riêng của người dùng hoặc của request trong trường static ở web app.
- Biến mọi thứ thành static "vì dễ hơn", che giấu phụ thuộc và cản trở việc test.
- Cố truy cập trường instance từ method static.

# In practice

Trong ASP.NET Core, hãy ưu tiên service đăng ký trong DI container thay vì static class cho bất cứ thứ gì có state hoặc tác động ra bên ngoài; một singleton service cho "một instance dùng chung" mà vẫn inject được và test được. Giữ static cho các tiện ích nhỏ, thuần.

# Question: sm-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa thành viên static và thành viên instance là gì? Cho ví dụ khi nào dùng mỗi loại.

## Answer
Thành viên instance thuộc về một object cụ thể: mỗi object có bản sao trường instance riêng, và method instance có thể dùng chúng qua `this`. Thành viên static thuộc về chính class: có một bản sao dùng chung cho cả ứng dụng, truy cập qua tên class, và method static không thể dùng trực tiếp trường instance. Tôi dùng thành viên instance cho dữ liệu và hành vi riêng của object, như các dòng của đơn hàng và `AddLine`. Tôi dùng static cho helper không có state và hằng số, như `Math.Max` hay một hàm biến tiêu đề thành URL slug.

## Key points
- Instance: theo từng object
- Static: một bản sao, thuộc về kiểu
- Method static không có `this`
- Ví dụ phù hợp cho mỗi loại

## Why it matters
Một câu hỏi cơ bản nhưng thường gặp, dẫn tới các câu hỏi thiết kế tiếp theo.

# Question: sm-web-bug
intent: Scenario
format: OpenEnded
difficulty: 3
parent: sm-explain

## Prompt
Trong một ứng dụng ASP.NET Core, một lập trình viên lưu người dùng đã đăng nhập vào `public static User CurrentUser`, được gán ở đầu mỗi request. Người dùng thỉnh thoảng thấy tên và đơn hàng của người khác. Giải thích vì sao.

## Answer
Trường static có một giá trị duy nhất dùng chung cho cả ứng dụng, nhưng web server xử lý đồng thời nhiều request từ nhiều người dùng khác nhau. Khi request của người dùng A gán `CurrentUser` và request của người dùng B gán nó ngay sau đó, request của A có thể tiếp tục chạy với người dùng B, nên A thấy dữ liệu của B. Đó là race condition trên state toàn cục và còn là vấn đề bảo mật. Dữ liệu theo request phải được lưu theo request: đọc người dùng từ `HttpContext.User`, hoặc dùng một scoped service đăng ký trong DI, thứ có instance mới cho mỗi request.

## Key points
- Static được dùng chung bởi mọi request và người dùng
- Các request đồng thời ghi đè lên nhau
- Vừa là race condition vừa là rò rỉ dữ liệu
- Dùng `HttpContext.User` hoặc scoped service

## Why it matters
Một mẫu lỗi thực tế và nghiêm trọng kiểm tra hiểu biết về static trong ngữ cảnh server.
