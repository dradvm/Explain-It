---
summary: Debug là một cuộc tìm kiếm. Hãy tái hiện lỗi, so điều bạn mong đợi với điều thực sự xảy ra, liên tục chia đôi vùng tìm kiếm, và mỗi lần chỉ thay đổi một thứ. Breakpoint, log, tab Network và git bisect là công cụ cho cuộc tìm kiếm đó.
---

# Lesson

Đọc stack trace thì dễ, khi có stack trace. Bài này nói về những bug khó hơn: một con số sai, một trang trống trơn, một thứ chỉ thỉnh thoảng mới hỏng.

### Phương pháp

1. **Tái hiện lỗi.** Tìm các bước chính xác, và rút gọn chúng hết mức. Không tái hiện được thì không thể biết mình đã sửa xong.
2. **Nói rõ bạn mong đợi gì và nhận được gì.** "Tổng là 90.000 trong khi phải là 100.000", không phải "tổng bị sai".
3. **Chia đôi vùng tìm kiếm.** Chọn một điểm ở giữa và kiểm tra dữ liệu ở đó còn đúng không. Lặp lại với nửa bị sai.
4. **Đưa ra một phỏng đoán và kiểm tra nó.** "Nếu giảm giá bị áp dụng hai lần, giá trị trước dòng này đã là 95.000."
5. **Mỗi lần chỉ thay đổi một thứ**, và hoàn tác những gì không giúp ích.
6. **Sửa nguyên nhân**, thêm test, và tìm xem lỗi tương tự có ở chỗ khác không.

### Chia đôi một vấn đề trên web

Một trang hiển thị sai tổng tiền. Tab Network chính là điểm giữa:

```text
Trình duyệt (React)  <--- tab Network --->  API  --->  Database
```

- Response đã chứa con số sai: vấn đề nằm ở API hoặc dữ liệu.
- Response đúng: vấn đề nằm ở front end.

Chỉ một lần nhìn đã loại được nửa hệ thống. Rồi làm tương tự bên trong API: giá trị có đúng khi vừa lấy từ database ra không?

### Debugger

- **Breakpoint**: dừng trước một dòng để bạn xem các biến.
- **Step over / into / out**: chạy qua dòng đó, đi vào trong method, hoặc chạy hết method hiện tại.
- **Conditional breakpoint**: chỉ dừng khi một điều kiện đúng, như `order.Id == 1042`. Hữu ích trong vòng lặp hàng nghìn phần tử.
- **Call stack**: cho biết ai đã gọi method này. Bấm vào một tầng để xem các biến của nó.
- **Watch**: hiển thị một biểu thức bạn chọn trong lúc chạy từng bước.
- **Dừng khi có exception được ném ra**: dừng ngay tại nguồn, kể cả khi một `catch` che nó đi.

Trong trình duyệt, dùng tab Sources hoặc viết `debugger;`. Với React, React DevTools cho xem props và state của từng component.

### Khi debugger không phù hợp

- **Production, hoặc lỗi phụ thuộc thời điểm**: dừng chương trình làm thay đổi tình huống. Hãy dùng log có id, để lần theo được một request.
- **"Tuần trước còn chạy"**: `git bisect` tìm ra commit gây lỗi bằng cách chia đôi lịch sử:

```bash
git bisect start
git bisect bad                 # phiên bản hiện tại bị hỏng
git bisect good v1.4.0         # phiên bản này còn chạy đúng
# thử phiên bản Git đưa cho bạn, trả lời "good" hoặc "bad", lặp lại
git bisect reset               # khi đã xong
```

Với 1.000 commit, chỉ cần khoảng 10 lần thử.

### "Trên máy em vẫn chạy"

Hãy tìm điểm khác biệt: cấu hình và biến môi trường, phiên bản, dữ liệu, múi giờ và ngôn ngữ, chữ hoa chữ thường trong tên file (Linux phân biệt, Windows thường thì không), cache, hoặc có nhiều người dùng cùng lúc hơn.

### Khi bạn bị bí

Hãy giải thích vấn đề thành tiếng, từng bước, cho đồng nghiệp hoặc cho một đồ vật trên bàn. Bạn thường tự nghe ra giả định sai của mình. Sau đó kiểm tra lại những điều bạn "chắc chắn": đây có đúng là đoạn code đang thực sự chạy không?

# Common mistakes

- Thay đổi nhiều thứ cùng lúc, nên không biết cái nào có tác dụng.
- Sửa ở nơi lỗi hiện ra thay vì nơi giá trị bắt đầu sai.
- Bỏ qua nội dung chính xác của thông báo lỗi.
- Cho rằng thư viện hoặc trình biên dịch sai. Gần như luôn là code của mình.
- Dừng lại khi vấn đề biến mất mà không biết vì sao.

# In practice

Người phỏng vấn hay hỏi về "bug khó nhất em từng sửa". Hãy chuẩn bị một câu chuyện dưới dạng cuộc tìm kiếm: triệu chứng, cách bạn thu hẹp dần, nguyên nhân, cách sửa, và điều gì giờ đây ngăn nó tái diễn.

# Question: dbg-method
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
Một người dùng nói tổng tiền trên trang đơn hàng bị sai. Không có lỗi nào báo ra. Bạn tìm nguyên nhân thế nào?

## Answer
Đầu tiên tôi xin một ví dụ chính xác: đơn nào, họ thấy gì và mong đợi gì. Tôi tái hiện bằng đơn đó, hoặc bằng bản sao dữ liệu của nó. Sau đó tôi chia đôi vấn đề bằng tab Network: nếu response của API đã chứa tổng sai thì front end không có lỗi và tôi xem back end; ngược lại tôi xem code React. Giả sử API sai. Tôi kiểm tra dữ liệu đã lưu, rồi đặt breakpoint ở chỗ tính tổng và so từng giá trị với con số tôi tự tính tay. Khi thấy giá trị sai đầu tiên, tôi đưa ra một phỏng đoán, ví dụ giảm giá bị áp dụng hai lần, và kiểm tra nó. Tôi sửa nguyên nhân, thêm unit test với các con số của đơn này, và kiểm tra xem các đơn khác có bị ảnh hưởng không.

## Key points
- Ví dụ chính xác và cách tái hiện
- Chia đôi hệ thống: tab Network, API, database
- Tìm giá trị sai đầu tiên
- Mỗi lần một phỏng đoán
- Sửa nguyên nhân, thêm test, kiểm tra dữ liệu khác

## Why it matters
Người phỏng vấn muốn thấy một cuộc tìm kiếm có trình tự, vốn là phần lớn công việc hằng ngày của junior.

# Question: dbg-loop
intent: Application
format: SingleChoice
difficulty: 1

## Prompt
Một chức năng import xử lý 20.000 dòng, và chỉ dòng có mã "X-731" cho kết quả sai. Cách nào nhanh nhất để xem dòng đó trong debugger?

## Choices
- [ ] Đặt breakpoint thường trong vòng lặp, rồi bấm Continue cho đến dòng đó :: Bạn có thể phải bấm hàng nghìn lần.
- [x] Đặt conditional breakpoint với `row.Code == "X-731"` :: Đúng. Chương trình cứ chạy và chỉ dừng ở dòng cần xem.
- [ ] In mọi biến của mọi dòng :: Sau đó bạn lại phải tìm trong một đống kết quả rất lớn.

## Answer
Conditional breakpoint chỉ dừng khi biểu thức của nó đúng. Trong vòng lặp chạy hàng triệu lần nó có thể chậm, vì điều kiện được kiểm tra mỗi lần. Khi đó, một câu `if` tạm có breakpoint bên trong, hoặc một unit test chỉ với dòng đó, sẽ nhanh hơn. Test ấy về sau vẫn còn hữu ích.

## Key points
- Chỉ dừng ở trường hợp cần xem
- Điều kiện có thể làm chậm vòng lặp rất lớn
- Test với riêng dòng đó cũng là cách tốt

## Why it matters
Cho thấy bạn biết dùng công cụ nhiều hơn một breakpoint đơn giản.

# Question: dbg-prod
intent: Debugging
format: OpenEnded
difficulty: 3

## Prompt
Một request bị lỗi khoảng một lần trong 200 lần gọi trên production, và không bao giờ lỗi trên máy bạn. Bạn điều tra thế nào?

## Answer
Vì lỗi phụ thuộc vào thứ tôi không thấy ở máy mình, tôi tìm điểm chung của các request bị lỗi. Tôi tìm các lần lỗi trong log và so với những lần thành công: thời điểm, người dùng, đầu vào, instance nào của server, thời gian xử lý, và có lần deploy nào ngay trước đó không. Nếu log chưa đủ, tôi thêm log có cấu trúc kèm request id quanh đoạn đáng ngờ rồi chờ các ca mới. Nguyên nhân điển hình là hai request cùng lúc (race condition), timeout ở dịch vụ bên ngoài, dữ liệu bất thường, hoặc một instance có cấu hình khác. Tôi đưa ra một phỏng đoán giải thích được vì sao "chỉ thỉnh thoảng", rồi cố ép nó xảy ra, ví dụ bằng các request song song hoặc một dịch vụ giả chạy chậm. Khi đã tái hiện được, tôi sửa và xem log để chắc rằng tỉ lệ lỗi thực sự về 0. Nếu trong lúc đó người dùng đang bị ảnh hưởng và lỗi bắt đầu từ một lần deploy, tôi rollback trước.

## Key points
- So sánh request lỗi với request thành công
- Thêm log kèm request id
- Nguyên nhân thường gặp: race, timeout, dữ liệu, cấu hình
- Ép điều kiện xảy ra để tái hiện
- Xác nhận cách sửa bằng cách đo trên production

## Why it matters
Kiểm tra cách bạn suy nghĩ khi cả debugger lẫn stack trace đều không đủ.
