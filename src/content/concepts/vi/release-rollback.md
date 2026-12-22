---
summary: Một bản release an toàn khởi động bản mới cạnh bản cũ, kiểm tra nó khoẻ mạnh, rồi mới chuyển lưu lượng sang. Khi vẫn có sự cố, hãy rollback trước và điều tra sau.
---

# Lesson

### Các chiến lược release

| Chiến lược | Cách hoạt động | Đánh đổi |
|---|---|---|
| Recreate | Dừng bản cũ, khởi động bản mới | Đơn giản, nhưng có gián đoạn |
| Rolling | Thay dần từng vài instance | Không cần thêm môi trường; hai bản chạy cùng lúc |
| Blue-green | Khởi động một bản sao đầy đủ thứ hai, rồi chuyển toàn bộ lưu lượng | Quay lại nhanh; cần gấp đôi tài nguyên trong một thời gian |
| Canary | Đưa một phần nhỏ lưu lượng sang bản mới trước | Ít người dùng gặp lỗi; cần số liệu giám sát tốt |

Render và Railway cho bạn một kiểu release không gián đoạn đơn giản: chúng khởi động bản mới, chờ nó khoẻ mạnh, chuyển lưu lượng rồi dừng bản cũ. Trên cả hai, gắn ổ đĩa (disk hoặc volume) vào service sẽ làm mất bảo đảm này. Trên Vercel, mỗi lần deploy là một bản sao hoàn chỉnh riêng, và lên production nghĩa là trỏ tên miền vào nó.

### Health check

Nền tảng không thể biết ứng dụng có hoạt động hay không nếu bạn không cho nó biết:

```csharp
builder.Services.AddHealthChecks();
app.MapHealthChecks("/health");
```

Đặt `/health` làm đường dẫn health check. Nếu bản mới mãi không khoẻ, lần deploy thất bại và người dùng vẫn ở bản cũ. Không có health check, có khi nền tảng chỉ biết được rằng "tiến trình đã khởi động".

Render còn tiếp tục gọi endpoint này sau khi deploy và khởi động lại instance nào lỗi liên tục. Vì vậy hãy cẩn thận khi kiểm tra database ở đó: nếu database trục trặc trong chốc lát, khởi động lại mọi instance API chẳng giúp được gì.

### Tắt an toàn (graceful shutdown)

Trước khi dừng bản cũ, nền tảng gửi cho nó tín hiệu `SIGTERM`. ASP.NET Core sẽ ngừng nhận request mới và làm xong các request đang dở. Nếu ứng dụng mất quá lâu, nó sẽ bị buộc dừng. Các job nền nên theo dõi `CancellationToken` của mình.

### Rollback

Rollback đưa **bản build trước đó** trở lại. Không phải build lại nên rất nhanh.

- **Vercel**: Instant Rollback trỏ tên miền về một bản deploy production cũ hơn.
- **Render**: chọn một lần deploy trước và nó dùng lại bản build đó.
- **Railway**: khôi phục image cũ cùng các biến của nó.

Ba điều cần nhớ:

1. Trên Vercel và Render, rollback **khiến các lần push mới không còn tự động lên production**. Hãy bật lại sau khi sửa xong, nếu không lần deploy tiếp theo trông như chẳng có tác dụng gì.
2. **Database không được rollback**. Đó là lý do migration phải chạy được với bản cũ.
3. Cấu hình cũng có thể quay về theo, vì bản deploy cũ có thể dùng các biến cũ của nó.

### Deploy không giống release

**Feature flag** giấu code mới sau một thiết lập. Bạn có thể deploy khi nó đang tắt, bật cho một số ít người dùng, và tắt đi mà không cần deploy. Hãy xoá flag khi tính năng đã ổn định.

### Sau khi deploy

Mở trang, thử luồng chính, rồi theo dõi log và tỉ lệ lỗi trong vài phút. Deploy báo xanh chỉ có nghĩa là ứng dụng đã khởi động.

# Common mistakes

- Ngồi debug trên production trong khi người dùng gặp lỗi, dù rollback chỉ mất một phút.
- Không có health check, nên bản hỏng vẫn nhận lưu lượng.
- Quên bật lại deploy tự động sau khi rollback.
- Phát hành một thay đổi lớn vào tối thứ Sáu mà không ai theo dõi.

# In practice

Hãy tập rollback một lần trước khi cần đến nó. Trong phỏng vấn, "bọn em rollback trong hai phút, rồi tìm ra nguyên nhân từ log" là câu chuyện thuyết phục hơn "bọn em chưa từng gặp sự cố".

# Question: rel-bad-deploy
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Năm phút sau khi deploy, người dùng báo lỗi ở bước thanh toán. Bạn làm gì?

## Answer
Đầu tiên tôi xác nhận nhanh: xem tỉ lệ lỗi và log, và lỗi có bắt đầu từ lần deploy đó không. Nếu có, tôi rollback ngay, vì khôi phục dịch vụ quan trọng hơn hiểu ra bug. Trước đó tôi kiểm tra bản release có kèm migration database không, vì code cũ phải chạy được với schema hiện tại. Tôi báo cho nhóm biết chuyện gì đang xảy ra, rồi kiểm tra bước thanh toán đã hoạt động lại. Sau đó tôi mới tìm nguyên nhân, dựa vào log và phần khác biệt giữa hai bản, và tái hiện nó bên ngoài production. Tôi sửa kèm một test có thể bắt được lỗi này, rồi phát hành qua pipeline bình thường, nhớ bật lại deploy tự động nếu nền tảng đã tạm dừng. Cuối cùng cả nhóm bàn xem điều gì có thể phát hiện lỗi sớm hơn, không đổ lỗi cho ai.

## Key points
- Xác nhận lỗi liên quan đến lần deploy
- Khôi phục dịch vụ trước: rollback
- Kiểm tra database có tương thích không
- Thông báo cho nhóm và xác nhận đã phục hồi
- Tìm nguyên nhân sau; sửa kèm test

## Mistakes
- Thử sửa nhanh trên production trước tiên
- Rollback mà không nghĩ đến migration

## Why it matters
Cho thấy thứ tự ưu tiên khi có áp lực, điều quan trọng hơn kiến thức công cụ ở đây.

# Question: rel-strategies
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
So sánh release kiểu rolling, blue-green và canary. Khi nào bạn chọn từng loại?

## Answer
Rolling thay dần các instance. Nó cần rất ít tài nguyên thêm và hợp với đa số ứng dụng, nhưng hai bản chạy cùng lúc và quay lại thì mất thời gian. Blue-green khởi động một môi trường đầy đủ thứ hai, kiểm tra, rồi chuyển toàn bộ lưu lượng cùng lúc. Quay lại gần như tức thì, nhưng tôi phải trả tiền cho hai môi trường trong lúc release, và cả hai vẫn dùng chung một database. Canary đưa một phần trăm nhỏ người dùng sang bản mới rồi tăng dần khi số liệu còn tốt. Nó giới hạn thiệt hại của một bản release lỗi, nhưng cần đủ lưu lượng và giám sát tốt mới nhận ra vấn đề. Với project nhỏ trên Render hoặc Railway, quy trình có sẵn gồm khởi động, health check và chuyển là đủ. Tôi chỉ cân nhắc canary cho sản phẩm có lưu lượng lớn.

## Key points
- Rolling: dần dần, rẻ, hai bản lẫn nhau
- Blue-green: chuyển toàn bộ, rollback nhanh, gấp đôi tài nguyên
- Canary: phần nhỏ trước, cần số liệu
- Database vẫn dùng chung
- Chọn theo quy mô và rủi ro của project

## Why it matters
Kiểm tra khả năng cân nhắc đánh đổi hơn là thuộc định nghĩa.

# Question: rel-no-deploy
intent: Debugging
format: SingleChoice
difficulty: 2
parent: rel-bad-deploy

## Prompt
Sau một lần Instant Rollback trên Vercel, bạn push bản sửa lên `main`. Build thành công nhưng trang thật vẫn hiện bản cũ. Vì sao?

## Choices
- [ ] Trình duyệt đang cache trang cũ :: Nói chung có thể xảy ra, nhưng không giải thích được vì sao mọi người truy cập đều nhận bản cũ.
- [x] Sau khi rollback, Vercel ngừng gán tên miền production cho bản deploy mới đến khi bạn hoàn tác hoặc promote một bản :: Đúng. Nhờ vậy lần push tiếp theo không ghi đè lên bản rollback.
- [ ] Vercel không build các commit sau khi rollback :: Vẫn build. Chỉ là chúng không lên production.

## Answer
Rollback tạm dừng việc tự động đưa bản mới lên, để một lần push còn chứa bug không thay thế được bản an toàn. Bản deploy mới có tồn tại nhưng tên miền không trỏ vào nó. Hãy promote bản đã sửa, thao tác này cũng bật lại việc tự động đưa lên. Render làm tương tự: tắt auto-deploy sau khi rollback.

## Key points
- Rollback tạm dừng việc tự động lên production
- Bản build có tồn tại nhưng chưa lên production
- Promote bản sửa để trở lại bình thường

## Why it matters
Một bất ngờ có thật giữa lúc sự cố, khi không ai có thời gian cho bất ngờ.
