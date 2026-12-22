---
summary: Hầu như buổi phỏng vấn fresher nào cũng yêu cầu bạn trình bày một project. Một câu trả lời tốt nêu được vấn đề, vai trò của bạn, kiến trúc, một vấn đề khó bạn đã giải quyết, và điều bạn sẽ làm khác đi, trong khoảng hai phút, và đứng vững trước các câu hỏi tiếp theo.
---

# Lesson

"Kể về một project bạn đã làm" thường là phần dài nhất của buổi phỏng vấn fresher. Người phỏng vấn dùng nó để đánh giá bạn thực sự đã làm gì, hiểu sâu đến đâu, và giao tiếp thế nào. Hãy chuẩn bị nó như một bài nói ngắn.

### Một cấu trúc hiệu quả

1. **Vấn đề (1–2 câu):** nó làm gì và cho ai. "Một web app cho câu lạc bộ ở trường để quản lý đăng ký sự kiện; trước đây chúng tôi dùng bảng tính và tin nhắn."
2. **Vai trò của bạn:** làm một mình, hay phần nào trong team. Hãy chính xác và trung thực: "Tôi làm API ASP.NET Core và database; một bạn khác làm frontend React."
3. **Kiến trúc và lựa chọn công nghệ:** các phần chính và *vì sao*. "Frontend React, ASP.NET Core Web API, PostgreSQL với EF Core, xác thực JWT; frontend deploy trên Vercel, API trên Render."
4. **Một vấn đề khó:** chuyện gì đã sai, bạn điều tra thế nào, bạn đã làm gì. "Hai người dùng có thể cùng lúc đăng ký suất cuối cùng; tôi phát hiện khi test và sửa bằng ràng buộc unique và một lệnh update nguyên tử."
5. **Kết quả:** điều gì đó cụ thể, như số người dùng, mức tăng tốc đo được, điểm số, hay một tính năng bạn tự hào.
6. **Điều bạn sẽ cải thiện:** cho thấy khả năng tự nhìn lại. "Tôi sẽ thêm integration test; tôi test thủ công và bỏ sót một lỗi ở luồng huỷ."

Hãy nhắm tới khoảng **hai phút**, rồi để họ đào sâu.

### Chuẩn bị cho câu hỏi tiếp theo

Người phỏng vấn sẽ khai thác bất cứ điều gì bạn nhắc tới:

- "Sao lại chọn PostgreSQL thay vì MongoDB?"
- "Xác thực của bạn hoạt động thế nào, từng bước một?"
- "Điều gì xảy ra nếu hai người dùng cùng làm X một lúc?"
- "Hệ thống sẽ xử lý thế nào nếu người dùng tăng gấp mười?"
- "Cho tôi xem code phần đó."

Chỉ nhắc tới công nghệ bạn giải thích được. Nếu bạn dùng thứ gì đó bằng cách chép theo tutorial, hãy học cách nó hoạt động trước buổi phỏng vấn.

### Mẹo

- Dùng "tôi" cho việc bạn làm và "chúng tôi" cho team, và nói thật cái nào là cái nào.
- Chuẩn bị sẵn code và, nếu được, một bản demo chạy được.
- Chuẩn bị hai project phòng khi họ muốn nghe thêm.
- Nắm rõ các con số: bao nhiêu bảng, endpoint, người dùng, bao nhiêu test.
- Nói "tôi không biết, nhưng tôi sẽ tìm hiểu thế này" là hoàn toàn ổn.

# Common mistakes

- Liệt kê công nghệ mà không giải thích vấn đề hay các quyết định của bạn.
- Nhận việc của team là của mình, rồi bị lộ qua câu hỏi tiếp theo.
- Nhắc tới công nghệ mà bạn không giải thích được.
- Nói mười phút liền không có cấu trúc.
- Không có câu trả lời cho "bạn sẽ làm gì khác đi?".

# In practice

Viết bài trình bày project ra giấy, nói to vài lần, và nhờ một người bạn đặt câu hỏi tiếp theo. Sau đó đi qua từng khái niệm trên bản đồ này và tự hỏi: "mình đã dùng cái này ở đâu trong project?" Những liên hệ đó tạo nên câu trả lời mạnh nhất.

# Question: eyp-walkthrough
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
"Kể về một project bạn tự hào." Hãy soạn câu trả lời theo cấu trúc trong bài học.

## Answer
Một câu trả lời tốt có dạng này, điền bằng project của chính bạn: "Tôi làm một web app đặt phòng thư viện cho khoa, nơi sinh viên đặt phòng tự học; trước đây việc này làm qua email và thường bị đặt trùng. Đây là project hai người; tôi làm ASP.NET Core Web API và database SQL Server với EF Core, còn bạn tôi làm frontend React. Chúng tôi dùng xác thực JWT với tên miền email của trường. Vấn đề khó nhất là ngăn đặt trùng khi hai sinh viên cùng đặt một khung giờ một lúc: tôi tái hiện bằng các request song song, rồi thêm unique index trên phòng và khung giờ, và xử lý lỗi vi phạm ràng buộc bằng response 409 rõ ràng. Khoảng 300 sinh viên đã dùng trong học kỳ đầu. Nếu làm lại, tôi sẽ thêm integration test tự động ngay từ đầu, vì chúng tôi chỉ phát hiện vài lỗi sau khi phát hành."

## Key points
- Vấn đề và nó dành cho ai
- Vai trò cá nhân rõ ràng, trung thực
- Kiến trúc kèm lý do
- Một vấn đề khó cụ thể và cách giải quyết
- Một kết quả và một suy ngẫm về cải thiện

## Why it matters
Phần trình bày project thường được đánh giá nặng nhất trong buổi phỏng vấn fresher.

# Question: eyp-followup
intent: Scenario
format: OpenEnded
difficulty: 2
parent: eyp-walkthrough

## Prompt
Người phỏng vấn hỏi: "Bạn nhắc tới xác thực JWT. Hãy trình bày chính xác điều gì xảy ra từ lúc đăng nhập tới một lời gọi API đã xác thực trong project của bạn." Bạn nên trả lời thế nào?

## Answer
Giải thích cụ thể luồng thực tế: người dùng gửi email và mật khẩu tới endpoint đăng nhập; server tìm người dùng, kiểm tra mật khẩu với hash có salt đã lưu, ví dụ bằng password hasher của ASP.NET Core Identity; nếu hợp lệ, server tạo một JWT chứa các claim như user ID và role, có thời hạn, ký bằng secret key lấy từ configuration, và trả về. Frontend lưu nó, lý tưởng là không ở chỗ dễ bị XSS, và gửi nó trong header `Authorization: Bearer` ở mỗi request. Ở API, middleware JWT bearer kiểm tra chữ ký, issuer, audience và thời hạn, rồi điền vào `HttpContext.User`; `[Authorize]` và các policy sau đó quyết định quyền truy cập, trả 401 khi token thiếu hoặc không hợp lệ và 403 khi không đủ quyền. Sau đó thành thật nêu một hạn chế, như chưa có refresh token, và cách bạn sẽ thêm nó.

## Key points
- Đăng nhập và kiểm tra hash mật khẩu
- Tạo token với claim, thời hạn và chữ ký
- Client gửi Bearer token
- Middleware kiểm tra và đặt người dùng; 401 so với 403
- Hạn chế thành thật và cách cải thiện

## Why it matters
Câu hỏi tiếp theo kiểm tra bạn có thực sự hiểu thứ mình đã làm không.
