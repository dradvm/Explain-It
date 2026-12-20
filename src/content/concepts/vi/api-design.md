---
summary: Một endpoint API tốt dùng URL theo tài nguyên, đúng HTTP method và mã trạng thái, validate dữ liệu đầu vào, và trả về dạng dữ liệu ổn định, dễ đoán. Hãy thiết kế nó từ góc nhìn của client.
---

# Lesson

Thiết kế endpoint là bài tập phỏng vấn phổ biến: "Thiết kế API cho ứng dụng to-do" hay "Bạn sẽ mở API cho đơn hàng thế nào?". Hãy đi qua lần lượt các quyết định sau.

### 1. Tài nguyên và URL

URL gọi tên **sự vật** (danh từ), còn HTTP method nói cần làm gì:

| Hành động | Method và URL | Thành công |
|---|---|---|
| Liệt kê đơn hàng | `GET /api/orders?status=paid&page=2` | 200 |
| Lấy một đơn | `GET /api/orders/42` | 200 / 404 |
| Tạo | `POST /api/orders` | 201 + `Location` |
| Thay thế | `PUT /api/orders/42` | 200 / 204 |
| Cập nhật một phần | `PATCH /api/orders/42` | 200 / 204 |
| Xoá | `DELETE /api/orders/42` | 204 |
| Tài nguyên con | `GET /api/orders/42/items` | 200 |

Tránh động từ trong URL như `/getOrders` hay `/deleteOrder?id=42`. Với các hành động không phải CRUD thuần, dùng tài nguyên con đọc rất tự nhiên: `POST /api/orders/42/cancellation`.

### 2. Dạng dữ liệu request và response

- Nhận một DTO request chỉ chứa những trường client được phép đặt.
- Trả về DTO response; không bao giờ để lộ entity của database.
- Giữ cách đặt tên nhất quán (JSON camelCase) và ngày tháng theo ISO 8601 kèm múi giờ.

### 3. Lỗi

Dùng đúng mã trạng thái và một body lỗi nhất quán. Định dạng **ProblemDetails** của ASP.NET Core là lựa chọn mặc định tốt:

```json
{
  "type": "https://tools.ietf.org/html/rfc9110#section-15.5.1",
  "title": "One or more validation errors occurred.",
  "status": 400,
  "errors": { "quantity": ["Quantity must be at least 1."] }
}
```

### 4. Danh sách

Không bao giờ trả về danh sách không giới hạn. Hỗ trợ **phân trang** (`page` và `pageSize`, hoặc cursor), cùng lọc và sắp xếp qua query parameter.

### 5. Tiến hoá

Client phụ thuộc vào hợp đồng (contract) của bạn. Thêm một trường không bắt buộc là an toàn; đổi tên hoặc xoá một trường sẽ làm hỏng client. Với thay đổi phá vỡ tương thích, hãy đánh phiên bản API (`/api/v2/...`).

### 6. Bảo mật

Xác thực, kiểm tra người dùng có được truy cập *đúng tài nguyên này* không (không chỉ tài nguyên bất kỳ), validate mọi dữ liệu đầu vào, và giới hạn tần suất các endpoint nhạy cảm như đăng nhập.

# Common mistakes

- Động từ trong URL và mọi thứ đều là `POST`.
- Trả về `200` kèm thông báo lỗi trong body.
- Danh sách không giới hạn.
- Kiểm tra người dùng đã đăng nhập nhưng không kiểm tra đơn hàng có thuộc về họ không.

# In practice

Phần lớn API bạn xây sẽ là JSON qua HTTP theo tài nguyên, được tài liệu hoá bằng OpenAPI (Swagger). Suy nghĩ trước về mã trạng thái, DTO, phân trang và phân quyền giúp tránh phần lớn việc làm lại về sau.

# Question: api-design-todo
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Thiết kế REST API cho một danh sách việc cần làm cá nhân: người dùng có thể liệt kê, tạo, cập nhật, đánh dấu hoàn thành và xoá công việc của mình. Nêu các endpoint, method và mã trạng thái.

## Answer
Tôi dùng `/api/tasks` làm tài nguyên, giới hạn trong phạm vi người dùng đang đăng nhập. `GET /api/tasks?completed=false&page=1&pageSize=20` liệt kê công việc của người dùng có lọc và phân trang, trả về 200. `GET /api/tasks/{id}` trả về một công việc với 200, hoặc 404 nếu không tồn tại hoặc thuộc về người khác. `POST /api/tasks` với tiêu đề và hạn chót tuỳ chọn tạo một công việc, trả về 201 Created kèm header `Location`; dữ liệu không hợp lệ trả về 400 với ProblemDetails. `PATCH /api/tasks/{id}` cập nhật các trường như tiêu đề hoặc `completed: true`, trả về 200 kèm công việc đã cập nhật; đánh dấu hoàn thành chỉ là một lần cập nhật. `DELETE /api/tasks/{id}` trả về 204. Mọi endpoint đều yêu cầu xác thực, trả về 401 nếu thiếu, và kiểm tra công việc có thuộc về người dùng hiện tại không. Response dùng DTO, không dùng entity.

## Key points
- URL theo tài nguyên với method đúng
- Mã trạng thái đúng, kể cả 201 và 204
- Phân trang hoặc lọc cho danh sách
- Lỗi validation trả về 400
- Xác thực cộng với kiểm tra quyền sở hữu theo người dùng

## Why it matters
"Thiết kế một API" là câu hỏi thực tế rất phổ biến với fresher.

# Question: api-idor
intent: Scenario
format: OpenEnded
difficulty: 3
parent: api-design-todo

## Prompt
Một tester đăng nhập bằng người dùng A và gọi `GET /api/orders/1001`, một đơn hàng của người dùng B, và nhận được nó. Endpoint có `[Authorize]`. Sai ở đâu và bạn sửa thế nào?

## Answer
`[Authorize]` chỉ kiểm tra người gọi đã được xác thực, không kiểm tra họ có được truy cập đơn hàng cụ thể này không. Đây là lỗ hổng insecure direct object reference, một dạng broken access control: bất kỳ người dùng đã đăng nhập nào cũng đọc được mọi đơn hàng chỉ bằng cách đổi ID. Cách sửa là kiểm tra quyền sở hữu ở mọi lần truy cập, thường bằng cách đưa người dùng vào truy vấn, như `_db.Orders.Where(o => o.Id == id && o.CustomerId == currentUserId)`, và trả về 404 khi không tìm thấy, để API không để lộ cả việc đơn hàng có tồn tại. Với các role như nhân viên hỗ trợ, dùng policy phân quyền theo tài nguyên. Tôi sẽ thêm integration test cho trường hợp truy cập chéo giữa người dùng.

## Key points
- Xác thực không phải là phân quyền cho một tài nguyên cụ thể
- Gọi tên lỗ hổng (IDOR / broken access control)
- Lọc theo người dùng hiện tại trong truy vấn
- Trả về 404 và thêm test

## Why it matters
Broken access control là một trong những lỗ hổng API thực tế phổ biến nhất.
