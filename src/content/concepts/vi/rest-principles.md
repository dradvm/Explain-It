---
summary: REST là một phong cách kiến trúc cho API: mọi thứ là tài nguyên có URL, HTTP method thể hiện hành động, request là stateless, và response dùng status code chuẩn. Biết method nào an toàn và idempotent rất quan trọng cho việc thử lại và cache.
---

# Lesson

**REST** (Representational State Transfer) là một tập ràng buộc để thiết kế web API. Phần lớn "REST API" trong thực tế theo các ý tưởng cốt lõi sau:

### Tài nguyên và biểu diễn

Mọi thứ API để lộ là một **tài nguyên (resource)** có URL: `/api/products/42`. Client nhận một **biểu diễn (representation)** của nó, thường là JSON. URL là danh từ; HTTP method là động từ.

### Method có ý nghĩa

| Method | Mục đích | An toàn | Idempotent |
|---|---|---|---|
| `GET` | Đọc | Có | Có |
| `POST` | Tạo, hoặc kích hoạt một hành động | Không | Không |
| `PUT` | Thay thế toàn bộ tài nguyên | Không | Có |
| `PATCH` | Cập nhật một phần | Không | Không nhất thiết |
| `DELETE` | Xoá | Không | Có |

- **An toàn (safe):** không thay đổi state của server. `GET` không bao giờ được xoá hay sửa gì.
- **Idempotent:** làm một lần hay mười lần đều có cùng tác động lên server. `DELETE /products/42` hai lần thì nó vẫn bị xoá; `POST /orders` hai lần tạo ra hai đơn.

Idempotency quan trọng vì mạng có thể lỗi: một client bị timeout không biết request có thành công không. Request idempotent có thể **thử lại an toàn**. Với `POST`, API thường nhận header **idempotency key** để lần thử lại không tạo ra thanh toán trùng.

### Stateless

Mỗi request mang theo mọi thứ cần để xử lý nó, kể cả xác thực (token hoặc cookie). Server không giữ state hội thoại giữa các request, giúp dễ chạy nhiều instance server sau load balancer.

### Các ràng buộc khác

- Tách biệt **client-server**: giao diện và API phát triển độc lập.
- **Cache được:** response cho biết nó có thể được cache không (`Cache-Control`, `ETag`).
- **Giao diện thống nhất:** URL, method và status code nhất quán trong toàn API.

### REST và các phương án khác

**GraphQL** cho phép client yêu cầu đúng các trường cần qua một endpoint; **gRPC** là RPC nhị phân hiệu quả, phổ biến giữa các service. REST vẫn là mặc định cho API công khai và web.

# Common mistakes

- Dùng `GET` cho hành động thay đổi dữ liệu, như `GET /deleteUser?id=5`.
- Nói `PUT` và `PATCH` là như nhau.
- Nhầm an toàn với idempotent: `DELETE` là idempotent nhưng không an toàn.
- Gọi bất kỳ API JSON qua HTTP nào là "RESTful" trong khi dùng `POST` cho mọi thứ.

# In practice

Người phỏng vấn liên tục hỏi "PUT và PATCH", "POST và PUT" và "idempotent là gì". Trong hệ thống thực, idempotency là thứ cho phép API thanh toán và đặt hàng sống sót qua việc client thử lại mà không trừ tiền hai lần.

# Question: rest-put-patch
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa `POST`, `PUT` và `PATCH` là gì?

## Answer
`POST` tạo một tài nguyên mới, thường ở URL collection như `/api/products`, với server gán ID, hoặc kích hoạt một hành động; nó không idempotent, nên gửi hai lần tạo ra hai tài nguyên. `PUT` thay thế toàn bộ tài nguyên ở một URL đã biết, như `/api/products/42`, bằng biểu diễn được gửi lên; các trường bị bỏ sót sẽ bị đặt lại, và nó idempotent, vì gửi cùng một `PUT` hai lần cho cùng kết quả. `PATCH` cập nhật một phần tài nguyên, chỉ gửi các trường cần đổi, như giá, và không được đảm bảo idempotent, ví dụ một patch tăng một bộ đếm.

## Key points
- POST tạo mới, không idempotent
- PUT thay thế toàn bộ tài nguyên, idempotent
- PATCH cập nhật một phần
- Nhắc tới idempotency

## Why it matters
Một trong những câu hỏi REST thường gặp nhất với fresher.

# Question: rest-idempotent
intent: Scenario
format: OpenEnded
difficulty: 3
parent: rest-put-patch

## Prompt
Một app mobile gọi `POST /api/payments`. Mạng bị timeout, app thử lại, và khách hàng bị trừ tiền hai lần. Giải thích vì sao và API có thể ngăn chặn điều đó thế nào.

## Answer
`POST` không idempotent: mỗi request tạo một thanh toán mới. Khi request đầu tiên thực ra đã thành công nhưng response bị mất, client không thể biết, nên lần thử lại tạo ra thanh toán thứ hai. Cách sửa chuẩn là idempotency key: client sinh một key duy nhất, như GUID, cho mỗi lần thử thanh toán và gửi nó trong header như `Idempotency-Key`, dùng lại cùng key khi thử lại. Server lưu key cùng kết quả, được bảo vệ bằng ràng buộc unique; nếu gặp lại cùng key, nó trả về kết quả ban đầu thay vì trừ tiền lần nữa. Điều này khiến thao tác an toàn khi thử lại.

## Key points
- POST không idempotent
- Response bị mất khiến client thử lại một request đã thành công
- Idempotency key do client sinh, dùng lại khi thử lại
- Server lưu key với ràng buộc unique và trả về kết quả ban đầu

## Why it matters
Nối một định nghĩa REST với một kiểu lỗi thực tế, tốn kém.
