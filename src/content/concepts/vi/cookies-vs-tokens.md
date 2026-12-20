---
summary: Sau khi đăng nhập, server phải nhận ra người dùng ở mọi request sau đó. Session cookie giữ state ở server; token như JWT mang các claim đã ký mà server có thể kiểm tra mà không cần tra cứu. Mỗi cách có đánh đổi khác nhau về lưu trữ và bảo mật.
---

# Lesson

HTTP là stateless, nên sau khi bạn đăng nhập, mọi request tiếp theo đều phải chứng minh bạn là ai. Có hai cách phổ biến.

### Session cookie

1. Người dùng đăng nhập; server tạo một **session** (lưu trong bộ nhớ, database hoặc Redis) và gán cho nó một ID ngẫu nhiên.
2. Server gửi `Set-Cookie: session=abc123; HttpOnly; Secure; SameSite=Lax`.
3. Trình duyệt tự động gửi cookie kèm mọi request tới site đó; server tra cứu session.

- Đăng xuất hay thu hồi quyền truy cập rất dễ: xoá session.
- Cần nơi lưu session dùng chung khi có nhiều server.
- Vì trình duyệt tự động gửi cookie, bạn phải phòng chống **CSRF** (cookie `SameSite` và anti-forgery token).

### Token (JWT)

1. Người dùng đăng nhập; server trả về một **JWT** (JSON Web Token) đã ký.
2. Client gửi nó ở mỗi request: `Authorization: Bearer eyJhbGciOi...`
3. Server kiểm tra **chữ ký** và thời hạn, rồi đọc các claim; không cần tra cứu database.

Một JWT có ba phần base64url: header, payload (các claim như ID người dùng, role, thời hạn) và chữ ký. Payload chỉ được **mã hoá dạng encode, không phải mã hoá bí mật (encrypt)**: ai cũng đọc được. Chữ ký chỉ chứng minh nó không bị sửa.

- Stateless và dễ dùng cho nhiều service và ứng dụng mobile.
- Khó thu hồi trước khi hết hạn, nên access token được để sống ngắn (vài phút) kèm **refresh token** để lấy token mới.
- Nếu lưu trong `localStorage`, bất kỳ script XSS nào cũng có thể đánh cắp nó.

### Các cờ cookie cần biết

- `HttpOnly`: JavaScript không đọc được cookie, hạn chế thiệt hại từ XSS.
- `Secure`: chỉ gửi qua HTTPS.
- `SameSite=Lax/Strict`: không gửi trong phần lớn request liên site, giúp giảm CSRF.

### Nên dùng cái nào

Với ứng dụng trình duyệt nói chuyện với backend của chính nó, cookie `HttpOnly` (chứa session ID hoặc token) nhìn chung là lựa chọn mặc định an toàn hơn. Bearer token phù hợp với ứng dụng mobile, client bên thứ ba và lời gọi giữa các service. Cookie và JWT thực ra không đối lập nhau: cookie là cơ chế lưu trữ và truyền tải, JWT là định dạng token, và JWT có thể được lưu trong cookie.

# Common mistakes

- Đặt dữ liệu nhạy cảm trong payload của JWT vì tưởng nó được mã hoá bí mật.
- JWT sống lâu mà không có cách thu hồi.
- Lưu token trong `localStorage` mà không cân nhắc XSS.
- Nhầm lẫn "cookie và JWT" giữa cơ chế lưu trữ và định dạng.

# In practice

ASP.NET Core hỗ trợ cả hai: cookie authentication cho ứng dụng render ở server hoặc cùng site, và JWT bearer authentication cho API. Dùng cách nào thì cũng phục vụ mọi thứ qua HTTPS và giữ secret dùng để ký token ngoài source control.

# Question: cvt-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
So sánh xác thực bằng session cookie với xác thực dựa trên JWT.

## Answer
Với session cookie, server lưu dữ liệu session và gửi cho trình duyệt một session ID ngẫu nhiên trong cookie, trình duyệt tự động gửi nó kèm mỗi request; server tra cứu session. Thu hồi rất dễ vì server chỉ cần xoá session, nhưng cần nơi lưu session dùng chung giữa các server và cần chống CSRF vì cookie được gửi tự động. Với JWT, server cấp một token đã ký chứa các claim như ID người dùng, role và thời hạn; client gửi nó, thường trong header `Authorization: Bearer`, và server kiểm tra chữ ký mà không cần tra cứu. Cách này stateless và hợp với mobile và nhiều service, nhưng token khó thu hồi trước khi hết hạn, nên access token được để sống ngắn kèm refresh token, và lưu trong `localStorage` khiến chúng dễ bị XSS. Payload ai cũng đọc được, nên không được chứa bí mật.

## Key points
- Session: state ở server, ID trong cookie, dễ thu hồi
- Cookie được gửi tự động: cần chống CSRF
- JWT: claim đã ký, kiểm tra không cần tra cứu
- JWT khó thu hồi: thời hạn ngắn cộng refresh token
- Payload JWT đọc được, vấn đề lưu trữ và XSS

## Why it matters
Thiết kế xác thực xuất hiện trong hầu hết buổi phỏng vấn web.

# Question: cvt-jwt-payload
intent: Conceptual
format: SingleChoice
difficulty: 2
parent: cvt-compare

## Prompt
Một lập trình viên đặt hash mật khẩu và số căn cước của người dùng vào payload của JWT, với lý do "JWT là an toàn". Sai ở đâu?

## Choices
- [ ] Không sai gì, vì token đã được ký :: Chữ ký chứng minh tính toàn vẹn; nó không che giấu nội dung.
- [x] Payload chỉ được encode bằng base64url, nên ai giữ token cũng đọc được :: Đúng. Dữ liệu nhạy cảm không bao giờ được đặt trong payload.
- [ ] JWT không thể chứa số :: Claim có thể chứa số, chuỗi và nhiều kiểu khác.

## Answer
Payload JWT tiêu chuẩn được encode bằng base64url, không được mã hoá bí mật, nên ai thấy token cũng giải mã và đọc được. Chữ ký chỉ chứng minh token không bị sửa. Chỉ giữ các định danh và claim không nhạy cảm trong đó.

## Key points
- Encode, không phải encrypt
- Chữ ký cho tính toàn vẹn, không phải tính bí mật

## Why it matters
Một hiểu lầm phổ biến và nguy hiểm.
