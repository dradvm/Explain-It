---
summary: Gõ một URL khởi động cả một chuỗi bước: DNS phân giải tên, kết nối TCP và TLS được mở, request HTTP được gửi, server xử lý và trả response, rồi trình duyệt render nó. Biết chuỗi này giúp bạn biết tìm ở đâu khi có gì đó chậm hoặc hỏng.
---

# Lesson

"Điều gì xảy ra khi bạn gõ một URL vào trình duyệt và nhấn Enter?" là một trong những câu hỏi phỏng vấn web phổ biến nhất. Hãy trình bày theo thứ tự.

### 1. Phân tích URL

`https://shop.vn/products?id=42` có **scheme** (`https`), **host** (`shop.vn`), **path** (`/products`) và **query string** (`id=42`).

### 2. Tra cứu DNS

Trình duyệt cần địa chỉ IP của `shop.vn`. Nó kiểm tra cache của mình, cache của hệ điều hành, rồi hỏi một **DNS resolver**, thứ truy vấn các DNS server cho đến khi có câu trả lời như `203.0.113.10`.

### 3. Mở kết nối

- Một kết nối **TCP** tới cổng 443 (bắt tay ba bước).
- Một lần bắt tay **TLS**: server chứng minh danh tính bằng chứng chỉ, và hai bên thống nhất khoá mã hoá. Đó là chữ "S" trong HTTPS.

### 4. Gửi request HTTP

```http
GET /products?id=42 HTTP/1.1
Host: shop.vn
Accept: text/html
Cookie: session=abc123
```

Một method, một path, các header, và với `POST`/`PUT` là một body.

### 5. Server xử lý

Thường đi qua load balancer hoặc reverse proxy trước. Trong ASP.NET Core, request sau đó đi qua **middleware pipeline** (chuyển hướng HTTPS, xác thực, routing...), tới một controller hoặc endpoint, có thể truy vấn database, và một response được tạo ra.

### 6. Response trả về

```http
HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8
Cache-Control: max-age=60
```

Một status code, các header và một body.

### 7. Trình duyệt render

Nó phân tích HTML thành DOM, yêu cầu CSS, JavaScript và ảnh (thêm nhiều request, thường song song), dựng layout và vẽ trang. JavaScript sau đó có thể gọi API và cập nhật trang.

### HTTP là stateless

Mỗi request đứng độc lập; server không nhớ request trước. Cookie hoặc token gửi kèm mỗi request là cách server biết bạn là ai.

# Common mistakes

- Bỏ qua hoàn toàn DNS hoặc TLS.
- Nhầm path của URL với query string.
- Nghĩ server nhớ bạn giữa các request mà không cần cookie hay token.
- Nói HTTPS chỉ "che URL": nó mã hoá toàn bộ request và xác minh server.

# In practice

Chuỗi này là bản đồ debug của bạn. "Không tìm thấy trang" là DNS; cảnh báo chứng chỉ là TLS; lỗi 500 là code server của bạn; trang chậm nhưng API nhanh thường là do render frontend hoặc tài nguyên lớn. Tab Network của trình duyệt cho thấy phần lớn các bước này cho mỗi request.

# Question: hrl-url
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Điều gì xảy ra, từng bước một, khi bạn gõ `https://shop.vn/products` vào trình duyệt và nhấn Enter?

## Answer
Trình duyệt phân tích URL thành scheme, host và path. Nó phân giải `shop.vn` thành địa chỉ IP bằng DNS, kiểm tra cache trước. Nó mở kết nối TCP tới server ở cổng 443 và thực hiện bắt tay TLS, trong đó server trình chứng chỉ và hai bên thống nhất khoá mã hoá. Sau đó nó gửi request HTTP `GET /products` với các header như `Host`, `Accept` và cookie nếu có. Server, thường đứng sau load balancer, xử lý request, trong ASP.NET Core là qua middleware pipeline tới controller, có thể truy vấn database, và trả về response gồm status code, header và body HTML. Trình duyệt phân tích HTML, tải CSS, JavaScript và ảnh bằng các request khác, dựng DOM và layout, rồi render trang.

## Key points
- Phân giải DNS
- Kết nối TCP và TLS
- Request HTTP với method, path và header
- Server xử lý và trả response kèm status code
- Trình duyệt phân tích, gửi thêm request và render

## Why it matters
Câu hỏi nền tảng web kinh điển; một câu trả lời có cấu trúc cho thấy bạn hiểu toàn bộ stack.

# Question: hrl-stateless
intent: Conceptual
format: SingleChoice
difficulty: 1

## Prompt
HTTP được mô tả là "stateless". Điều đó nghĩa là gì?

## Choices
- [ ] Server không thể lưu dữ liệu vào database :: Server lưu dữ liệu thoải mái; stateless là nói về giao thức.
- [x] Mỗi request độc lập; bản thân giao thức không nhớ các request trước :: Đúng. Cookie hoặc token gửi kèm mỗi request mang thông tin danh tính.
- [ ] Response không thể được cache :: Cache rất phổ biến và được điều khiển bằng header.

## Answer
Mỗi request HTTP độc lập và chứa mọi thứ server cần để xử lý; giao thức không lưu nhớ gì về các request trước. Ứng dụng tạo sự liên tục bằng cách gửi cookie hoặc token kèm mỗi request.

## Key points
- Các request độc lập
- Cookie hoặc token mang danh tính

## Why it matters
Giải thích vì sao session, cookie và token tồn tại.
