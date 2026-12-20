---
summary: Kiến trúc phân tầng chia ứng dụng thành tầng trình bày, tầng nghiệp vụ và tầng dữ liệu, trong đó mỗi tầng chỉ gọi tầng bên dưới. Nó giữ các mối quan tâm tách biệt, nhưng quá nhiều tầng mỏng thêm thủ tục mà không thêm giá trị.
---

# Lesson

Cách phổ biến nhất để tổ chức một ứng dụng nghiệp vụ là theo **tầng (layer)**, mỗi tầng một trách nhiệm:

```text
 Presentation   Controllers / API endpoints / UI       HTTP in, HTTP out
      │
 Business       Services, domain classes, rules          what the business does
      │
 Data access    DbContext, repositories, external APIs  how data is stored
      │
   Database
```

**Quy tắc:** một tầng có thể phụ thuộc vào tầng bên dưới, không bao giờ vào tầng bên trên. Tầng dữ liệu không biết gì về controller; code nghiệp vụ không biết gì về HTTP.

### Cái gì nằm ở đâu

- **Trình bày (presentation):** routing, model binding, validate hình dạng request, ánh xạ sang và từ DTO, chọn status code.
- **Nghiệp vụ (business):** quy tắc và quy trình, như "đơn trên 10 triệu được giảm 5%" hay "đơn đã giao không thể huỷ".
- **Truy cập dữ liệu (data access):** truy vấn, lưu, ánh xạ tới bảng, gọi dịch vụ bên ngoài.

### DTO ở ranh giới

Trả **DTO** (data transfer object) từ API thay vì entity database. Như vậy hợp đồng API ổn định khi schema thay đổi và tránh để lộ các trường như hash mật khẩu.

### Một biến thể: dependency inversion

Ở phiên bản đơn giản, tầng nghiệp vụ phụ thuộc vào tầng truy cập dữ liệu. Kiến trúc "clean" hay "onion" đảo ngược điều đó: tầng nghiệp vụ định nghĩa các interface như `IOrderRepository`, và tầng dữ liệu implement chúng, nên quy tắc nghiệp vụ không phụ thuộc vào thứ gì kỹ thuật.

### Đừng phân tầng quá mức

Bốn project và sáu tầng cho một ứng dụng CRUD nhỏ nghĩa là mỗi tính năng chạm tới nhiều file chỉ để chuyển dữ liệu qua lại. Các lựa chọn thực dụng phổ biến:

- Dùng `DbContext` của EF Core trực tiếp trong service thay vì bọc nó trong repository generic.
- Tổ chức theo **thư mục tính năng** (`Orders/`, `Customers/`) để code của một tính năng nằm cùng nhau, với phân tầng bên trong.

# Common mistakes

- Trả thẳng entity EF từ controller.
- Quy tắc nghiệp vụ nằm trong controller hoặc rải rác trong stored procedure SQL ở nhiều tầng.
- Các tầng chỉ chuyển tiếp lời gọi, thêm file mà không thêm sự tách biệt.
- Tầng dưới tham chiếu tới tầng trên.

# In practice

Phần lớn project ASP.NET Core bạn tham gia sẽ dùng một dạng nào đó của mô hình này: controller, service, truy cập dữ liệu, thường kèm DTO. Giải thích được vì sao mỗi tầng tồn tại, và khi nào một tầng là vô nghĩa, chính là điều người phỏng vấn tìm kiếm.

# Question: la-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Mô tả một kiến trúc phân tầng điển hình cho web API. Mỗi tầng chứa những gì?

## Answer
Một web API điển hình có ba tầng. Tầng trình bày, gồm controller hoặc endpoint, xử lý HTTP: routing, model binding, validate request, ánh xạ sang DTO và chọn status code. Tầng nghiệp vụ, gồm service và class domain, chứa quy tắc và quy trình nghiệp vụ, như quy tắc giảm giá hay những thay đổi trạng thái nào được phép. Tầng truy cập dữ liệu, dùng `DbContext` của EF Core hoặc repository, xử lý truy vấn, lưu và dịch vụ bên ngoài. Mỗi tầng chỉ phụ thuộc vào tầng bên dưới, nên tầng dữ liệu không biết gì về HTTP và quy tắc nghiệp vụ có thể test mà không cần web server. DTO được trả cho client thay vì entity database.

## Key points
- Trình bày, nghiệp vụ, truy cập dữ liệu
- Trách nhiệm đúng cho mỗi tầng
- Phụ thuộc chỉ hướng xuống
- Nhắc tới DTO hoặc khả năng test

## Why it matters
Kiến thức được mong đợi ở mọi vị trí backend.

# Question: la-entity
intent: Scenario
format: OpenEnded
difficulty: 2
parent: la-explain

## Prompt
Một controller trả thẳng entity EF Core `User` từ `GET /api/users/5`. Điều này có thể gây ra vấn đề gì?

## Answer
Thứ nhất, nó có thể làm lộ dữ liệu: entity có thể chứa các trường như `PasswordHash`, cờ nội bộ hoặc cột audit mà client không bao giờ được thấy. Thứ hai, nó gắn API công khai với schema database: đổi tên hoặc thêm cột làm thay đổi response API và có thể làm hỏng client. Thứ ba, navigation property có thể gây vấn đề: serialize chúng có thể kích hoạt lazy loading, gây tham chiếu vòng, hoặc trả về nhiều dữ liệu hơn dự định rất nhiều. Cuối cùng, cùng entity đó thường được dùng làm input, cho phép over-posting, khi client đặt các trường như `IsAdmin` mà nó không được kiểm soát. Ánh xạ sang DTO `UserResponse` với đúng các trường client cần tránh được tất cả những điều này.

## Key points
- Làm lộ trường nhạy cảm
- Gắn hợp đồng API với schema
- Vấn đề navigation property (vòng lặp, lazy loading, quá nhiều dữ liệu)
- Over-posting ở input
- Sửa: ánh xạ sang DTO

## Why it matters
Một lỗi thực tế rất phổ biến với hậu quả cụ thể về bảo mật và bảo trì.
