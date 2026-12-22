---
summary: Một cách phổ biến để deploy project React và ASP.NET Core là đặt frontend trên Vercel, còn API và database trên Render hoặc Railway. Phần khó thì ở đâu cũng giống nhau: cổng, biến môi trường, CORS và kết nối database.
---

# Lesson

### Hai thứ khác nhau cần hosting

- **Ứng dụng React** sau khi build là file tĩnh. Nó cần CDN, không cần server.
- **API** là một tiến trình chạy liên tục, cần một cổng, bộ nhớ và database.

Vì vậy nhiều project dùng hai nơi:

```text
Trình duyệt -> Vercel (file tĩnh React, CDN)
            -> Render hoặc Railway (API ASP.NET Core) -> PostgreSQL trên cùng nền tảng
```

### Chọn nền tảng

| | Vercel | Render | Railway |
|---|---|---|---|
| Mạnh nhất ở | Frontend, Next.js, function ngắn | API chạy liên tục, worker, database | API, worker và database trong một project |
| API .NET | Không có sẵn runtime .NET (container đang ở bản beta) | Dùng Dockerfile | Tự động, hoặc dùng Dockerfile |
| Deploy | Mỗi lần push, kèm link preview | Khi push, hoặc sau khi CI đậu | Khi push, hoặc sau khi CI đậu |
| Cần lưu ý | Function không phải chỗ cho việc chạy nền | Dịch vụ miễn phí ngủ khi không có truy cập | Chi phí tính theo mức sử dụng |

Đây là các **platform as a service** (PaaS): bạn đưa code, họ lo server, HTTPS và khởi động lại. Để so sánh, Azure App Service có ý tưởng tương tự, còn AWS ECS cho nhiều quyền kiểm soát hơn và cũng phải cấu hình nhiều hơn. Gói và giới hạn hay thay đổi, nên hãy xem trang giá hiện tại.

### Từng bước

1. **Database**: tạo PostgreSQL trên Render hoặc Railway. Cả hai đều không có dịch vụ SQL Server được quản lý sẵn, nên với EF Core hãy dùng provider `Npgsql.EntityFrameworkCore.PostgreSQL`.
2. **API**: kết nối repository và thêm Dockerfile. Đặt `ConnectionStrings__Shop` và `Cors__Origin`, rồi đặt đường dẫn health check là `/health`.
3. **Frontend**: import repository vào Vercel, đặt thư mục gốc là `web`, và đặt `VITE_API_URL` thành địa chỉ của API.
4. **CORS**: cho phép đúng origin của frontend trong API.

```csharp
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(builder.Configuration["Cors:Origin"]!)   // https://shop.vercel.app, không có dấu / ở cuối
    .AllowAnyHeader()
    .AllowAnyMethod()));
```

**Route của SPA**: nếu bạn dùng URL kiểu `/orders/15`, hãy thêm rewrite vào `vercel.json` để khi tải lại trang không bị 404:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

### Cái bẫy connection string

Các nền tảng hiển thị địa chỉ database dưới dạng URL: `postgresql://user:pass@host:5432/shop`. Npgsql lại cần các cặp key-value: `Host=host;Port=5432;Database=shop;Username=user;Password=pass`. Hãy ghép dạng này từ các giá trị riêng lẻ mà nền tảng cung cấp, và dùng địa chỉ **nội bộ** (internal) khi API và database cùng nền tảng.

### Gói miễn phí cũng có cái giá

Trên Render, web service miễn phí sẽ ngủ sau 15 phút không có truy cập, và request kế tiếp phải chờ khoảng một phút. Database miễn phí của Render hết hạn sau 30 ngày kể từ lúc tạo. Để demo thì ổn. Hãy mở trang vài phút trước buổi phỏng vấn.

# Common mistakes

- Để sót `http://localhost:5000` trong bản build production của frontend.
- Dùng `AllowAnyOrigin` cho hết lỗi CORS thay vì liệt kê đúng origin.
- Trông đợi một serverless function chạy job nền hoặc giữ dữ liệu trong bộ nhớ.
- Dán URL `postgresql://` vào connection string của .NET.
- Chọn hạ tầng cloud phức tạp cho một project nhỏ, rồi không giải thích nổi.

# In practice

Một cách deploy đơn giản mà bạn giải thích được trọn vẹn có giá trị trong phỏng vấn hơn một sơ đồ cloud lớn đi copy về. Hãy biết vì sao từng phần nằm ở đó, và bạn sẽ thay đổi gì nếu lưu lượng tăng.

# Question: plat-choose
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Bạn có frontend React build bằng Vite, một API ASP.NET Core và database PostgreSQL. Với một project nhỏ, bạn sẽ đặt từng phần ở đâu và vì sao?

## Answer
Tôi đặt ứng dụng React trên Vercel. Sau khi build nó chỉ là file tĩnh nên CDN phục vụ rất tốt, và mỗi pull request có một link preview. API là tiến trình chạy liên tục, nên tôi đặt trên Render hoặc Railway bằng Dockerfile, vì Vercel không có sẵn runtime .NET và được thiết kế quanh các function ngắn. Database PostgreSQL nằm cùng nền tảng và cùng region với API, để hai bên nói chuyện qua mạng nội bộ với độ trễ thấp. Sau đó tôi đặt địa chỉ API ở frontend, connection string và origin được phép ở API, cùng đường dẫn health check. Đánh đổi là ít quyền kiểm soát hơn AWS hay Azure, và gói miễn phí bị khởi động nguội. Với project nhỏ tôi chấp nhận điều đó, và vì API là một Docker image nên sau này tôi có thể chuyển đi nơi khác.

## Key points
- Frontend tĩnh trên CDN như Vercel
- API chạy liên tục trên Render hoặc Railway bằng Docker
- Database gần API, trên mạng nội bộ
- Cấu hình nối các phần: URL của API, CORS, connection string
- Nói thật về đánh đổi và có đường chuyển đi

## Mistakes
- Nêu tên nền tảng mà không có lý do
- Chọn Kubernetes cho một project nhỏ

## Why it matters
Câu "em deploy nó thế nào?" gần như luôn theo sau phần trình bày project.

# Question: plat-cors-live
intent: Debugging
format: OpenEnded
difficulty: 2
parent: plat-choose

## Prompt
Ở local mọi thứ đều chạy. Sau khi deploy, ứng dụng React trên Vercel tải được nhưng mọi lời gọi API đều lỗi. Bạn tìm nguyên nhân thế nào?

## Answer
Tôi mở tab Network của trình duyệt và xem một request lỗi. Đầu tiên là URL: nếu nó vẫn trỏ về `localhost` thì `VITE_API_URL` chưa được đặt lúc Vercel build ứng dụng. Vite đưa giá trị đó vào bundle lúc build, nên tôi đặt biến rồi deploy lại. Nếu URL đúng nhưng console báo lỗi CORS, tôi so origin của trang với origin mà API cho phép; `https`, đúng tên miền và dấu `/` ở cuối đều quan trọng. Lỗi phía server cũng có thể trông giống lỗi CORS, vì response lỗi có thể thiếu header CORS, nên tôi xem cả log của API. Nếu request treo khoảng một phút rồi chạy được, đó là do dịch vụ miễn phí đang ngủ. Nếu trả về 500, log thường cho thấy thiếu biến hoặc sai connection string.

## Key points
- Bắt đầu từ request thật trong tab Network
- Sai URL: biến lúc build, nên phải deploy lại
- CORS: so khớp chính xác origin
- Xem log API để tìm lỗi 500 và cấu hình thiếu
- Nghĩ đến khởi động nguội

## Why it matters
Kiểm tra xem bạn điều tra có thứ tự hay đổi thiết lập lung tung.

# Question: plat-worker
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Ứng dụng của bạn phải liên tục xử lý một hàng đợi email. Đoạn code đó nên chạy ở đâu?

## Choices
- [ ] Trong một Vercel function lặp vô hạn :: Function có giới hạn thời gian và được thiết kế để trả lời một request rồi kết thúc.
- [x] Trong một background worker hoặc dịch vụ luôn chạy trên Render hoặc Railway :: Đúng. Công việc này cần một tiến trình chạy liên tục.
- [ ] Trong ứng dụng React, bằng `setInterval` :: Nó dừng khi người dùng đóng tab, và còn làm lộ thông tin đăng nhập email.

## Answer
Công việc liên tục cần một tiến trình chạy lâu dài: một background worker, hoặc một hosted service bên trong API không bao giờ ngủ. Serverless function hợp với việc ngắn, được khởi động bởi một request hoặc theo lịch. Một web service miễn phí hay ngủ khi rảnh cũng sẽ ngừng xử lý hàng đợi.

## Key points
- Việc liên tục cần tiến trình chạy lâu dài
- Function dành cho việc ngắn
- Dịch vụ ngủ thì việc nền cũng dừng

## Why it matters
Cho thấy bạn chọn nơi chạy theo cách code hoạt động, không theo tên tuổi.
