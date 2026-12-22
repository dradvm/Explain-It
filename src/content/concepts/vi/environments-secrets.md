---
summary: Cùng một code chạy ở development, preview và production với cấu hình khác nhau. Biến phía server được đọc khi ứng dụng chạy, còn biến frontend như VITE_ được ghi vào bundle lúc build và ai cũng xem được.
---

# Lesson

### Vì sao cần nhiều môi trường

| Môi trường | Mục đích | Dữ liệu |
|---|---|---|
| Development | Laptop của bạn | Giả hoặc được seed |
| Preview hoặc staging | Kiểm tra thay đổi trước khi phát hành | Database riêng, không bao giờ là khách hàng thật |
| Production | Người dùng thật | Thật |

Quy tắc: **cùng code, khác cấu hình**. Nếu bạn phải sửa code mới deploy được thì có một thiết lập đang nằm sai chỗ.

### Trên các nền tảng thực tế

- **Vercel** có Production, Preview và Development, mỗi biến có thể mang giá trị khác nhau ở từng nơi. Mỗi nhánh được push có một bản deploy preview.
- **Railway** có các environment bên trong một project. Bạn có thể nhân bản một environment để làm staging, và nó có thể tạo environment tạm cho từng pull request.
- **Render** giữ biến theo từng service, và environment group giúp nhiều service dùng chung biến.

Trên AWS hoặc Azure, bạn sẽ dùng dịch vụ như Secrets Manager hoặc Key Vault cho cùng việc này.

### Lúc chạy và lúc build

Sự khác biệt này gây ra rất nhiều lỗi khi deploy.

- **Code server đọc biến khi chạy.** `ConnectionStrings__Shop` được đọc khi API khởi động, nên cùng một Docker image chạy được ở cả staging lẫn production.
- **Ứng dụng Vite không có server.** `import.meta.env.VITE_API_URL` bị thay bằng giá trị của nó *trong lúc build*. Đổi biến về sau không có tác dụng gì cho đến khi bạn build lại.

```ts
const api = import.meta.env.VITE_API_URL;   // được ghi vào JavaScript lúc build
```

Các bản deploy trên Vercel cũng giữ nguyên giá trị lúc chúng được tạo, nên sau khi đổi biến bạn phải **deploy lại**.

### Công khai và bí mật

Mọi thứ trong JavaScript của trình duyệt đều công khai. Tiền tố `VITE_` (hoặc `NEXT_PUBLIC_` trong Next.js) nghĩa là "cho mọi người xem". Địa chỉ API đặt ở đó thì ổn. Secret key thanh toán hay mật khẩu database thì không: hãy giữ ở server, và để trình duyệt gọi API của bạn.

### Giữ gìn secret

- Không bao giờ commit secret. Hãy commit file `.env.example` chỉ có tên biến.
- Dùng secret khác nhau ở từng môi trường, để lộ ở staging không mở được production.
- **Nếu bị lộ, xoay vòng (rotate) trước tiên**: tạo giá trị mới, deploy nó, vô hiệu hoá giá trị cũ. Xoá khỏi lịch sử Git không làm nó an toàn trở lại.
- Kiểm tra các thiết lập bắt buộc lúc khởi động, để thiếu biến thì hỏng lần deploy chứ không phải hỏng với khách hàng đầu tiên.

# Common mistakes

- Đặt secret vào biến `VITE_`.
- Đổi biến trong dashboard rồi chờ trang thật thay đổi mà không deploy lại.
- Cho bản preview kết nối vào database production.
- In toàn bộ biến môi trường ra log khi debug.

# In practice

Khi thứ gì đó chạy ở local nhưng không chạy sau khi deploy, hãy so cấu hình trước khi soi code: biến đã được đặt chưa, có đúng môi trường không, có đúng tên không, và sau đó đã deploy lại chưa?

# Question: env-build-runtime
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Bạn đổi `VITE_API_URL` trong dashboard Vercel, nhưng trang thật vẫn gọi địa chỉ cũ. Trong khi đó API trên Render nhận biến mới ngay sau khi khởi động lại. Vì sao hai bên khác nhau?

## Answer
Ứng dụng React là file tĩnh. Vite thay `import.meta.env.VITE_API_URL` bằng giá trị thật trong lúc build, nên địa chỉ cũ đã nằm sẵn trong JavaScript được deploy. Không có tiến trình server nào để đọc giá trị mới, nên tôi phải deploy lại, tức là build lại. Còn API là một tiến trình đang chạy và đọc biến môi trường khi khởi động, nên chỉ cần khởi động lại. Đây cũng là lý do một Docker image phục vụ được cả staging và production, còn ứng dụng Vite thường cần build riêng cho từng môi trường.

## Key points
- Biến Vite được ghi vào lúc build
- File tĩnh không đọc được giá trị mới: phải deploy lại
- Biến phía server được đọc khi khởi động
- Một image dùng cho nhiều môi trường với API

## Why it matters
Kiểm tra xem bạn có hiểu một lần build frontend thực sự tạo ra cái gì.

# Question: env-public-secret
intent: Conceptual
format: SingleChoice
difficulty: 1

## Prompt
Giá trị nào sau đây an toàn khi đặt trong biến `VITE_`?

## Choices
- [ ] Mật khẩu database, vì Vercel mã hoá các biến :: Nó được mã hoá trong dashboard, nhưng giá trị `VITE_` mà ứng dụng dùng sẽ nằm trong JavaScript ai cũng đọc được.
- [ ] Secret key của cổng thanh toán, nếu repository ở chế độ riêng tư :: Repository riêng tư, nhưng trang đã build thì không.
- [x] Địa chỉ công khai của API :: Đúng. Dù sao người dùng cũng thấy nó trong tab Network.

## Answer
Giá trị `VITE_` được code sử dụng sẽ trở thành một phần của bundle trên trình duyệt, nên hãy coi như nó đã được công bố. Chỉ đặt ở đó những giá trị bạn sẵn lòng cho mọi người xem. Secret ở lại server, và trình duyệt dùng tính năng đó thông qua API của bạn.

## Key points
- Giá trị VITE_ là công khai
- Repository riêng tư không bảo vệ được bundle
- Secret ở lại server

## Why it matters
Lộ key trong code frontend là lỗi phổ biến và đắt giá của người mới.

# Question: env-leak
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Bạn phát hiện một giờ trước mình đã push một API key thật lên repository GitHub công khai. Bạn làm gì, theo thứ tự nào?

## Answer
Đầu tiên tôi xoay vòng key: tạo key mới, đặt vào biến môi trường của nền tảng, deploy lại, rồi thu hồi key cũ. Nếu key đó nguy hiểm, như key thanh toán, tôi thu hồi ngay và chấp nhận gián đoạn ngắn. Tôi coi như nó đã bị sao chép, vì bot liên tục quét các repository công khai. Sau đó tôi báo cho trưởng nhóm và xem log của nhà cung cấp để tìm lượt sử dụng lạ. Tiếp theo tôi xoá key khỏi code, đọc nó từ cấu hình và thêm file vào `.gitignore`. Dọn lịch sử Git chỉ là dọn dẹp thêm, không phải cách khắc phục, vì các bản clone và cache có thể vẫn còn key. Để tránh lặp lại, tôi bật secret scanning kèm push protection.

## Key points
- Xoay vòng hoặc thu hồi trước tiên
- Coi như key đã bị sao chép
- Báo cho nhóm và kiểm tra việc lạm dụng
- Xoá khỏi Git là chưa đủ
- Phòng ngừa: cấu hình, gitignore, secret scanning

## Why it matters
Người phỏng vấn muốn nghe đúng thứ tự, và muốn biết bạn sẽ báo cáo chứ không giấu.
