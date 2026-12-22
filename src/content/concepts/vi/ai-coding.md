---
summary: Công cụ AI viết code rất nhanh, nhưng bạn là người chịu trách nhiệm cho những gì mình nộp. Hãy cho nó đủ bối cảnh, kiểm tra kết quả như review pull request của người lạ, bảo vệ dữ liệu riêng tư, và đừng bao giờ nộp code mà bạn không giải thích được.
---

# Lesson

### Vì sao người phỏng vấn hỏi

Nhiều nhóm đang dùng trợ lý AI, nên câu "em có dùng AI không?" hiếm khi là cái bẫy. Người phỏng vấn muốn biết bạn có **làm chủ** công cụ không. "Em không bao giờ dùng" và "nó viết hết cho em" đều là câu trả lời yếu.

### Nó giúp được ở đâu, và cần cẩn thận ở đâu

| Dùng tốt | Cần cẩn thận |
|---|---|
| Giải thích lỗi hoặc đoạn code lạ | Bảo mật, xác thực, thanh toán |
| Bản nháp cho test và code lặp lại | Quy tắc nghiệp vụ mà nó không thể biết |
| Gợi ý trường hợp bạn bỏ quên | Thư viện mới hoặc ít người dùng |
| So sánh hai cách làm | Thay đổi lớn mà bạn sẽ không đọc |

Code thường **trông** đúng. Các vấn đề hay gặp là method không tồn tại, dùng API của phiên bản cũ, thiếu trường hợp biên, và test chỉ lặp lại những gì code làm.

### Cách làm việc có trách nhiệm

1. **Hiểu công việc trước.** Nếu không mô tả được kết quả mong đợi, bạn không thể đánh giá câu trả lời.
2. **Cho bối cảnh**: code liên quan, phiên bản, giới hạn, và một ví dụ đầu vào, đầu ra.
3. **Yêu cầu từng phần nhỏ** mà bạn thật sự đọc được.
4. **Kiểm tra**: đọc từng dòng, chạy thử, test trường hợp biên, và tra các method lạ trong tài liệu chính thức.
5. **Nhận trách nhiệm**: khi review, "AI viết đấy ạ" không phải là lời giải thích.

### Dữ liệu riêng tư

Đừng dán mật khẩu, key, dữ liệu khách hàng hoặc code công ty vào công cụ mà công ty chưa cho phép. Hãy theo quy định của công ty, và hỏi nếu bạn chưa biết quy định đó.

### Học cùng AI

Nếu AI giải hết mọi bài tập, bạn đang luyện đọc đáp án chứ không phải giải quyết vấn đề. Hãy tự thử trước, rồi xin gợi ý thay vì lời giải, rồi giải thích lại bằng lời của mình. Phỏng vấn thường kiểm tra bạn khi không có trợ giúp.

### Khi phỏng vấn hoặc làm bài test ở nhà

Hãy theo quy định được đưa ra, và hỏi nếu chưa rõ. Nếu bài làm ở nhà cho phép dùng AI, hãy nói bạn đã dùng thế nào. Hãy sẵn sàng cho việc phải sửa code đó trực tiếp. Nếu không được phép thì đừng dùng: bị phát hiện là kết thúc, và các câu hỏi tiếp theo thường sẽ làm lộ ra.

# Common mistakes

- Nộp code mà bạn không giải thích được từng dòng.
- Tin một câu trả lời vì nó nghe rất tự tin.
- Để cùng một công cụ viết cả code lẫn test mà không kiểm tra xem test có thể thất bại không.
- Dán secret hoặc dữ liệu khách hàng vào công cụ công cộng.
- Chấp nhận một thay đổi lớn vì đọc nó mất quá nhiều thời gian.

# In practice

Hãy chuẩn bị sẵn một ví dụ thật: bạn đã yêu cầu gì, câu trả lời sai ở đâu, và bạn nhận ra bằng cách nào. Nó thuyết phục hơn mọi câu nói chung chung về việc dùng AI có trách nhiệm.

# Question: aiu-use
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
"Em có dùng công cụ AI khi code không? Dùng thế nào?"

## Answer
"Dạ có, cho một số việc. Em dùng để giải thích thông báo lỗi, viết nháp các đoạn code lặp lại và gợi ý trường hợp test em có thể bỏ sót. Em quyết định hướng làm trước và chỉ yêu cầu từng phần nhỏ, để đọc được hết. Em coi kết quả như pull request của một người không quen: chạy thử, test trường hợp biên và tra method lạ trong tài liệu. Ví dụ, có lần nó cho em một câu truy vấn phân trang không có `ORDER BY`, nên các trang có thể bị lặp dòng. Em nhận ra vì test với các ngày trùng nhau bị lỗi. Em không dán secret hay code công ty vào công cụ chưa được phép, và không nộp code mà em không giải thích được." Hãy dùng ví dụ đã thật sự xảy ra với bạn.

## Key points
- Trung thực, nêu việc cụ thể
- Bạn quyết định hướng làm và đọc hết
- Kiểm tra: chạy thử, test, tài liệu
- Không đưa dữ liệu riêng tư ra ngoài
- Ví dụ thật về lần phát hiện lỗi

## Why it matters
Một câu hỏi giờ đã phổ biến, và ví dụ sẽ cho thấy phần còn lại có thật hay không.

# Question: aiu-review
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Một trợ lý AI viết method tính giảm giá đơn hàng, kèm mười test đều đậu. Bạn nên làm gì trước khi mở pull request?

## Choices
- [ ] Không cần gì thêm, vì mười test đậu chứng minh nó đúng :: Test được viết từ cùng một hiểu lầm sẽ đậu cùng với code sai.
- [ ] Hỏi chính trợ lý đó xem code có đúng không :: Có thể gợi thêm ý tưởng, nhưng đó không phải bằng chứng.
- [x] So code và test với quy tắc nghiệp vụ, tự thêm trường hợp biên, và kiểm tra rằng có test thất bại khi bạn cố ý làm hỏng code :: Đúng. Bạn đối chiếu với yêu cầu, và kiểm tra rằng test thật sự phát hiện được lỗi.

## Answer
Yêu cầu quyết định thế nào là đúng, không phải code. Hãy đọc quy tắc, ví dụ "tối đa 50%, không cộng dồn với ưu đãi khác", và kiểm tra có test cho nó. Thử với 0, giá trị lớn nhất và một giá trị không hợp lệ. Rồi cố ý sửa sai code: nếu mọi test vẫn đậu, các test đó không bảo vệ được gì.

## Key points
- Đối chiếu với yêu cầu
- Test và code có thể sai giống nhau
- Tự kiểm tra trường hợp biên
- Một test có ích phải có khả năng thất bại

## Why it matters
Khi việc tạo ra code ngày càng dễ, kiểm tra là kỹ năng quan trọng hơn.
