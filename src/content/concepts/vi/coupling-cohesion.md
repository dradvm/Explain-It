---
summary: Cohesion (độ gắn kết) là mức độ các phần bên trong một module thuộc về nhau. Coupling (độ phụ thuộc) là mức độ các module phụ thuộc vào nhau. Hãy hướng tới gắn kết cao và phụ thuộc thấp.
---

# Lesson

Hai từ này là bộ từ vựng cho câu hỏi "code này có dễ thay đổi không?".

- **Cohesion** nói về bên trong một module (một class, một thư mục, một service). Gắn kết cao nghĩa là mọi thứ trong đó phục vụ một mục đích.
- **Coupling** nói về các kết nối giữa các module. Phụ thuộc thấp nghĩa là một module có thể thay đổi mà không buộc nơi khác phải thay đổi theo.

### Gắn kết thấp

```csharp
public class UserManager
{
    public void Register(User user) { }
    public void SendNewsletter() { }
    public byte[] ExportUsersToExcel() { }
    public void ResizeAvatar(Stream image) { }
}
```

Bốn việc không liên quan trong một class. Mọi thay đổi về newsletter, xuất Excel hay ảnh đều chạm vào file này, và bất kỳ ai dùng chức năng đăng ký đều phụ thuộc vào tất cả.

### Phụ thuộc chặt

```csharp
public class OrderService
{
    public void PlaceOrder(Order order)
    {
        var db = new SqlConnection("Server=prod;...");   // biết chi tiết database
        var mailer = new SmtpClient("smtp.company.com"); // biết mail server
        // ...
    }
}
```

`OrderService` biết chính xác nó dùng database và mail server nào. Bạn không thể test nó mà không có chúng, và đổi nhà cung cấp nghĩa là phải sửa logic nghiệp vụ.

### Nới lỏng nó

Phụ thuộc vào **cái** bạn cần, không phải **cách** nó được làm:

```csharp
public class OrderService
{
    private readonly IOrderRepository _orders;
    private readonly INotifier _notifier;

    public OrderService(IOrderRepository orders, INotifier notifier)
    {
        _orders = orders;
        _notifier = notifier;
    }
}
```

Giờ `OrderService` chỉ phụ thuộc vào hai interface nhỏ.

### Các kiểu phụ thuộc cần để ý

- Biết chi tiết bên trong của class khác thay vì hợp đồng công khai của nó.
- State toàn cục dùng chung có thể thay đổi.
- Nhiều module cùng phụ thuộc vào một class "thượng đế" khổng lồ.
- Hai module luôn phải thay đổi cùng nhau: dấu hiệu chúng nên thuộc về một module (gắn kết thấp) hoặc ranh giới đặt sai chỗ.

# Common mistakes

- Nói mục tiêu là "không phụ thuộc gì": các module phải làm việc cùng nhau; mục tiêu là phụ thuộc vào những hợp đồng nhỏ, ổn định.
- Thêm interface ở khắp nơi rồi gọi là đã tách rời, trong khi mỗi thay đổi vẫn lan ra nhiều file.
- Chỉ chia code theo tầng kỹ thuật, nên một thay đổi tính năng chạm tới mười thư mục.

# In practice

Một phép thử thực tế: nghĩ tới một thay đổi có khả năng xảy ra ("chuyển từ email sang SMS", "thêm một quy tắc giảm giá") và đếm số file bạn phải sửa. Gắn kết và phụ thuộc tốt giữ con số đó nhỏ. Thư mục theo tính năng, service nhỏ và constructor injection là những công cụ hằng ngày.

# Question: cc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Coupling và cohesion nghĩa là gì? Chúng ta muốn tổ hợp nào?

## Answer
Cohesion mô tả mức độ các trách nhiệm bên trong một module thuộc về nhau chặt chẽ đến đâu; gắn kết cao nghĩa là một class hay module có một mục đích rõ ràng. Coupling mô tả mức độ một module phụ thuộc vào các module khác; phụ thuộc thấp nghĩa là bạn có thể thay đổi một module mà không phải thay đổi các module khác. Chúng ta muốn gắn kết cao và phụ thuộc thấp, vì khi đó mỗi thay đổi được giữ cục bộ: bạn biết sửa ở đâu, và nó không lan ra cả hệ thống. Phụ thuộc thấp không có nghĩa là không có phụ thuộc; nó nghĩa là phụ thuộc vào những hợp đồng nhỏ, ổn định thay vì vào chi tiết bên trong của module khác.

## Key points
- Cohesion: bên trong một module, một mục đích
- Coupling: phụ thuộc giữa các module
- Muốn gắn kết cao, phụ thuộc thấp
- Lợi ích: thay đổi được giữ cục bộ

## Why it matters
Hai ý tưởng này là nền tảng của hầu hết câu hỏi thiết kế bạn sẽ gặp.

# Question: cc-refactor
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Hãy nhìn class `UserManager` trong bài học (đăng ký, newsletter, xuất Excel, resize avatar). Bạn sẽ tái cấu trúc nó thế nào, và được lợi gì?

## Answer
Tôi tách nó theo trách nhiệm thành các class có gắn kết cao: `RegistrationService` để đăng ký người dùng, `NewsletterService` để gửi newsletter, `UserExportService` để xuất Excel và `AvatarService` để xử lý ảnh. Mỗi class nhận những gì nó cần, như repository người dùng hay thư viện xử lý ảnh, qua constructor. Lợi ích là mỗi class chỉ thay đổi vì một lý do, đủ nhỏ để hiểu và test riêng, và code cần chức năng đăng ký không còn phụ thuộc vào thư viện Excel hay xử lý ảnh. Thay đổi cách resize avatar không còn có thể làm hỏng chức năng đăng ký.

## Key points
- Tách theo trách nhiệm, không tuỳ tiện
- Mỗi class mới có một lý do để thay đổi
- Phụ thuộc hẹp hơn
- Nêu lợi ích: nhỏ hơn, dễ test, thay đổi được giữ cục bộ

## Why it matters
Người phỏng vấn muốn thấy bạn biến nguyên tắc thành một cách tái cấu trúc cụ thể.

# Question: cc-scenario
intent: Scenario
format: OpenEnded
difficulty: 3
parent: cc-refactor

## Prompt
Mỗi lần team thêm một trường vào entity `Customer`, họ phải sửa model database, ba DTO, hai mapper, class validation và bốn component React. Đó là vấn đề coupling, cohesion, hay cả hai? Bạn sẽ điều tra gì?

## Answer
Chủ yếu là vấn đề cohesion kèm triệu chứng coupling: một khái niệm, "một trường của khách hàng", bị rải ra nhiều nơi, nên một thay đổi lan qua nhiều tầng. Trước hết tôi kiểm tra xem tất cả các bản sao đó có cần thiết không. Một số DTO có thể giống hệt nhau và gộp được; mapper có thể thay bằng projection đơn giản; quy tắc validation có thể đặt cạnh model mà nó kiểm tra. Tôi cũng xem frontend có thể dùng một client có kiểu được sinh ra từ mô tả OpenAPI của API không, để kiểu ở frontend tự động theo backend. Tôi sẽ không bỏ mọi tầng, vì giữ model database tách khỏi hợp đồng API bảo vệ client khỏi thay đổi schema; mục tiêu là chỉ giữ lại sự trùng lặp nào thực sự mang lại sự bảo vệ.

## Key points
- Nhận ra hiểu biết về một khái niệm bị rải rác
- Đặt câu hỏi mỗi bản sao có xứng đáng tồn tại không
- Đề xuất cách giảm cụ thể (gộp DTO, client được sinh, validation đặt cùng chỗ)
- Nhận ra một số sự tách biệt là bảo vệ có chủ đích

## Why it matters
Cho thấy khả năng đánh giá chín chắn: "thêm tầng" hay "bớt tầng" đều không tự động đúng.
