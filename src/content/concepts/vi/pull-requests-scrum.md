---
summary: Một pull request nên nhỏ, giải thích vì sao cần thay đổi và dễ kiểm thử. Khi review, hãy bàn về code chứ không phải về người viết. Với Scrum, nhóm lên kế hoạch cho từng sprint ngắn và dùng buổi họp hằng ngày để phát hiện vấn đề sớm.
---

# Lesson

### Pull request mà người khác muốn review

- **Nhỏ**: một mục đích. Tách phần refactor và tính năng mới thành hai pull request.
- **Có giải thích**: đổi gì, vì sao, và kiểm thử thế nào. Thêm ảnh chụp nếu đổi giao diện.
- **Bạn tự kiểm tra trước**: đọc lại diff của chính mình. Bạn sẽ thấy cái `console.log` bỏ quên.
- **Xanh**: build và test đậu trước khi bạn xin thời gian của người khác.

```text
Lọc đơn hàng theo trạng thái

Vì sao: nhân viên hỗ trợ phải cuộn qua hàng trăm đơn để tìm đơn chưa thanh toán.
Làm gì: thêm ?status= vào GET /api/orders và một dropdown ở trang đơn hàng.
Cách kiểm thử: mở /orders, chọn "Chưa thanh toán". Trạng thái lạ trả về 400.
Không bao gồm: lưu bộ lọc lần trước (ticket 214).
```

### Khi nhận review

Nhận xét là về code, không phải về bạn. Hãy trả lời từng cái: sửa, hoặc giải thích vì sao không. "Hợp lý, em đã sửa" là đủ. Nếu tranh luận qua lại nhiều lần, hãy nói chuyện năm phút rồi ghi kết quả vào pull request.

### Khi đi review, kể cả khi là fresher

Câu hỏi của bạn có ích: "Nếu danh sách rỗng thì chỗ này ra sao ạ?" Hãy xem theo thứ tự này:

1. Nó có làm đúng yêu cầu của ticket không? Còn thiếu trường hợp nào?
2. Bảo mật và dữ liệu: kiểm tra đầu vào, quyền truy cập, secret.
3. Hành vi quan trọng đã có test chưa?
4. Bạn có đọc hiểu được không? Tên gọi, độ dài, code trùng lặp.

Để việc định dạng cho linter. Hãy nói rõ nhận xét nào bắt buộc sửa và nhận xét nào chỉ là gợi ý.

### Scrum trong một phút

**Agile** là một tư tưởng: giao từng phần nhỏ, lấy phản hồi, điều chỉnh. **Scrum** là một cách thực hiện nó.

| Sự kiện | Mục đích |
|---|---|
| Sprint | Khoảng thời gian cố định, tối đa một tháng, thường là hai tuần, kết thúc bằng thứ dùng được |
| Sprint planning | Chọn mục tiêu và công việc cho mục tiêu đó |
| Daily Scrum | 15 phút: tiến độ hướng đến mục tiêu, và điều gì đang cản trở |
| Sprint review | Cho các bên liên quan xem kết quả và lấy phản hồi |
| Retrospective | Thống nhất cách để nhóm làm việc tốt hơn |

**Product Owner** quyết định điều gì có giá trị nhất, **Scrum Master** giúp nhóm làm việc hiệu quả, còn **Developers** xây dựng sản phẩm. **Kanban** là một cách khác: không có sprint, công việc chảy qua một bảng, và số việc đang làm cùng lúc bị giới hạn.

### Một lời cập nhật hằng ngày có ích

"Em đã xong endpoint lọc. Hôm nay em làm dropdown. Em đang bị kẹt: chưa có quyền vào database test." Ngắn gọn, và nêu rõ điều bạn cần. Đó không phải bản báo cáo để chứng minh bạn có làm việc.

### Ước lượng

Ước lượng không phải là lời hứa. Hãy chia nhỏ công việc, nói ra điều bạn chưa biết, và báo cho nhóm **sớm** khi việc kéo dài hơn. Vấn đề thật sự là đến ngày cuối mọi người mới biết, chứ không phải bản thân việc trễ.

# Common mistakes

- Một pull request 2.000 dòng mang tên "update".
- Coi nhận xét là công kích cá nhân, hoặc chấp nhận tất cả mà không hiểu.
- Duyệt mà không đọc vì người viết là senior.
- Bị kẹt hai ngày mà không nói với ai.
- Mô tả Scrum chỉ là "sáng nào cũng họp".

# In practice

Nếu chưa đi làm, hãy dùng đồ án nhóm: các bạn chia việc thế nào, ai review code, làm gì khi có người trễ. Nếu làm một mình, bạn vẫn có thể tự mở pull request cho mình và để CI kiểm tra.

# Question: team-pr
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Thế nào là một pull request tốt?

## Answer
Một pull request tốt thì nhỏ và có một mục đích, để người review hiểu được trong vài phút. Phần mô tả nói vì sao cần thay đổi, nó làm gì, kiểm thử thế nào và phần nào cố ý chưa làm, kèm ảnh chụp nếu giao diện thay đổi. Trước khi nhờ review, tôi tự đọc diff của mình, dọn phần thừa và kiểm tra build, test đã đậu. Hành vi quan trọng phải có test. Nếu công việc lớn, tôi chia ra, ví dụ thay đổi database trước, rồi API, rồi giao diện. Nhờ vậy review nhanh hơn, tìm được nhiều lỗi hơn, và nếu có gì hỏng thì dễ revert.

## Key points
- Nhỏ, một mục đích
- Giải thích vì sao, làm gì và kiểm thử thế nào
- Tự review trước, CI xanh
- Việc lớn được chia thành nhiều bước

## Why it matters
Pull request là thứ đầu tiên một nhóm mới nhìn thấy ở bạn.

# Question: team-disagree
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Khi review, một senior yêu cầu bạn sửa theo hướng mà bạn cho là sai. Bạn làm gì?

## Answer
Trước hết tôi giả định rằng mình có thể đang thiếu thông tin, nên tôi hỏi: "Anh/chị thấy bản hiện tại có vấn đề gì ạ?" Sau đó tôi giải thích lý do của mình bằng thứ cụ thể, như một test, một số đo, tài liệu hoặc một cách làm có sẵn trong project. Nếu sau vài nhận xét vẫn chưa thống nhất, tôi đề nghị gọi nhanh, vì viết chữ dễ làm bất đồng nghe gay gắt hơn. Nếu chỉ là vấn đề phong cách, tôi chấp nhận và theo nhóm. Nếu tôi tin nó gây bug thật hoặc lỗi bảo mật, tôi trình bày rõ trường hợp đó và khi cần thì nhờ thêm người thứ ba. Khi đã có quyết định, tôi làm cho đàng hoàng và ghi lý do vào pull request.

## Key points
- Hỏi trước khi bảo vệ ý mình
- Dùng bằng chứng, không dùng cảm tính
- Chuyển sang nói chuyện khi nhận xét đi vòng quanh
- Bỏ qua chuyện phong cách, giữ vững khi có rủi ro thật
- Cam kết với quyết định cuối cùng

## Why it matters
Các nhóm tìm người có thể bất đồng mà vẫn dễ làm việc cùng.

# Question: team-blocked
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
Đang là ngày thứ hai của một việc ba ngày, và bạn bị kẹt ở cùng một lỗi từ sáng. Làm gì là tốt nhất?

## Choices
- [ ] Tiếp tục thử đến hạn chót để không ai nghĩ mình yếu :: Nhóm chỉ biết khi đã quá muộn để giúp.
- [ ] Nhờ ngay một senior viết hộ :: Xong việc, nhưng bạn học được rất ít và không cho thấy nỗ lực nào của mình.
- [x] Ghi lại những gì đã thử và kết quả mong đợi, hỏi ngay bây giờ, và báo rằng việc có thể trễ :: Đúng. Câu hỏi rõ ràng thì trả lời nhanh, và nhóm vẫn kịp điều chỉnh kế hoạch.

## Answer
Hãy đặt cho mình một giới hạn, ví dụ một giờ không tiến triển, rồi hỏi. Một câu hỏi tốt gồm mục tiêu, lỗi chính xác, những gì đã thử và phỏng đoán hiện tại của bạn. Báo sớm cho nhóm về rủi ro là một phần của công việc.

## Key points
- Đặt giới hạn thời gian khi bị kẹt
- Hỏi kèm bối cảnh và những gì đã thử
- Báo rủi ro sớm

## Why it matters
Hỏi đúng cách và đúng lúc là điều các công ty mong nhất ở một fresher.
