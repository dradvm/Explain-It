---
summary: Khi người phỏng vấn đưa ra một bài toán thiết kế xa lạ, họ muốn thấy quy trình của bạn: làm rõ yêu cầu, bắt đầu với một thiết kế đơn giản, rồi thảo luận đánh đổi và nó sẽ thay đổi thế nào khi mở rộng quy mô.
---

# Lesson

"Thiết kế một dịch vụ rút gọn URL" hay "bạn sẽ xây hệ thống đặt phòng thư viện thế nào?" Ở mức fresher, không ai mong một hệ thống phân tán hoàn hảo. Họ muốn thấy **cách bạn suy nghĩ qua một thứ xa lạ**.

### 1. Làm rõ điều được hỏi

- Người dùng là ai, và họ làm những việc chính gì?
- Cái gì nằm trong phạm vi cuộc trao đổi này, và cái gì không?
- Quy mô thế nào: mười người dùng hay mười triệu? Phải phản hồi nhanh tới đâu?
- Có ràng buộc cứng nào không: phải chạy offline, phải giữ dữ liệu nhiều năm?

Viết ra hai ba use case cốt lõi, như "tạo một link rút gọn" và "truy cập link rút gọn và được chuyển hướng".

### 2. Phác thảo một thiết kế đơn giản chạy được

Bắt đầu với kiến trúc hiển nhiên: một client, một API, một database. Đặt tên các entity và endpoint chính:

```text
POST /api/links  { url }         → { code: "aZ3k9" }
GET  /{code}                      → 302 redirect to the original URL

Links(Id, Code UNIQUE, OriginalUrl, CreatedAt, ClickCount)
```

### 3. Đi qua các luồng chính

Lần theo một request từ đầu tới cuối. Việc này thường bộc lộ những chỗ hổng: mã được sinh ra thế nào? Nếu hai người dùng nhận cùng một mã thì sao? Nếu URL độc hại thì sao?

### 4. Thảo luận đánh đổi và tăng trưởng

Chỉ đến lúc này mới nói về quy mô: "Lượt đọc nhiều hơn hẳn lượt ghi, nên tôi sẽ cache các mã phổ biến." "Cập nhật `ClickCount` ở mỗi lượt truy cập tạo tranh chấp ghi; tôi có thể ghi nhận lượt click bất đồng bộ." Gọi tên từng đánh đổi: đơn giản so với hiệu năng, nhất quán so với tốc độ.

### 5. Thừa nhận điều bạn không biết

"Tôi chưa dùng message queue ở production, nhưng tôi hiểu nó sẽ tách rời bước này" là một câu trả lời ổn. Nói phét còn tệ hơn thành thật.

### Những câu tự hỏi hữu ích

- Dữ liệu là gì, và chúng liên quan với nhau thế nào?
- Cái gì được đọc nhiều nhất, cái gì được ghi nhiều nhất?
- Điều gì xảy ra khi có thứ hỏng giữa chừng?
- Nếu nó chậm, tôi sẽ đo cái gì đầu tiên?

# Common mistakes

- Nhảy ngay tới microservice, Kafka và Kubernetes cho bài toán chỉ cần một API và một database.
- Không hỏi câu nào để làm rõ.
- Thiết kế trong im lặng, hoặc từ chối bắt đầu vì bài toán xa lạ.
- Bỏ qua các trường hợp lỗi và bảo mật.

# In practice

Cùng quy trình đó áp dụng cho những task thật đầu tiên của bạn: hiểu yêu cầu, xây phiên bản đơn giản nhất chạy được, rồi cải thiện dựa trên nhu cầu thực tế. Người phỏng vấn đang kiểm tra xem giao cho bạn một task mở có an toàn không.

# Question: up-url
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
Thiết kế một dịch vụ rút gọn URL đơn giản. Trình bày cách tiếp cận của bạn.

## Answer
Trước hết tôi làm rõ phạm vi: người dùng gửi một URL dài và nhận một mã ngắn; truy cập URL ngắn sẽ chuyển hướng; có thể đếm lượt click; và tôi sẽ hỏi về lưu lượng dự kiến và link có hết hạn không. Một thiết kế đơn giản là một API với một database. `POST /api/links` kiểm tra URL, sinh một mã ngắn duy nhất, ví dụ từ một chuỗi base-62 ngẫu nhiên 6 đến 8 ký tự với unique index và thử lại khi trùng, lưu nó, và trả về URL ngắn. `GET /{code}` tra cứu mã và trả về redirect, hoặc 404 nếu không tồn tại. Bảng là `Links(Id, Code UNIQUE, OriginalUrl, CreatedAt, ExpiresAt NULL)`. Về đánh đổi: lượt chuyển hướng nhiều hơn hẳn lượt tạo, nên tôi sẽ cache các mã phổ biến trong bộ nhớ hoặc Redis; đếm click ở mỗi lượt chuyển hướng gây tranh chấp ghi, nên tôi sẽ ghi nhận chúng bất đồng bộ; và tôi sẽ giới hạn tần suất tạo link và kiểm tra URL với danh sách site độc hại để chống lạm dụng.

## Key points
- Làm rõ yêu cầu và quy mô trước
- Thiết kế API cộng database đơn giản với endpoint và bảng
- Giải thích cách sinh mã và đảm bảo tính duy nhất
- Thảo luận cache, tranh chấp ghi hoặc lạm dụng như các đánh đổi

## Why it matters
Một câu hỏi thiết kế mở kinh điển để kiểm tra tư duy có cấu trúc.

# Question: up-clarify
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
Người phỏng vấn nói: "Hãy thiết kế một hệ thống đặt phòng họp." Những câu hỏi đầu tiên bạn sẽ hỏi trước khi thiết kế bất cứ thứ gì là gì?

## Answer
Tôi sẽ hỏi ai dùng nó, ví dụ toàn bộ nhân viên một công ty hay nhiều công ty, và khoảng bao nhiêu người và phòng. Các hành động cốt lõi là gì: tìm phòng trống theo thời gian và sức chứa, đặt phòng, huỷ, có thể là đặt lặp lại. Những quy tắc nào áp dụng: hai lượt đặt có được chồng lên nhau không, có thời lượng tối đa không, admin có thể duyệt hoặc ghi đè lượt đặt không? Người dùng đăng nhập thế nào, có thể qua tài khoản công ty hiện có. Có cần tích hợp với lịch như Outlook hay Google không, và có cần thông báo không. Sau đó tôi xác nhận những phần nào nằm trong phạm vi cuộc trao đổi, để thiết kế luồng đặt phòng cốt lõi trước, đặc biệt là ngăn đặt trùng.

## Key points
- Người dùng là ai và quy mô
- Các use case cốt lõi
- Quy tắc nghiệp vụ, đặc biệt là chồng lịch
- Tích hợp và xác nhận phạm vi

## Why it matters
Đặt câu hỏi tốt là điều đầu tiên người phỏng vấn đánh giá trong vòng thiết kế.
