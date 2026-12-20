---
summary: CORS là quy tắc của trình duyệt cho phép server khai báo những website nào khác được đọc response của nó qua JavaScript. Lỗi CORS nghĩa là server chưa cho phép origin của trang bạn, và phải sửa ở server, không phải ở frontend.
---

# Lesson

Ứng dụng React của bạn chạy ở `http://localhost:5173` và gọi API ở `https://localhost:7001`. Console của trình duyệt hiện:

```text
Access to fetch at 'https://localhost:7001/api/products' from origin 'http://localhost:5173'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present.
```

### Same-origin policy

Một **origin** gồm scheme + host + port. `http://localhost:5173` và `https://localhost:7001` là hai origin khác nhau. Mặc định, trình duyệt chặn JavaScript ở một origin **đọc response** từ origin khác. Điều này bảo vệ bạn: một site độc hại không thể dùng trình duyệt đang đăng nhập của bạn để đọc API ngân hàng của bạn.

### CORS nới lỏng nó, theo điều kiện của server

**Cross-Origin Resource Sharing** cho phép server khai báo ai được đọc response của nó, bằng các header:

```http
Access-Control-Allow-Origin: http://localhost:5173
```

Với các request "không đơn giản" (như `PUT`, `DELETE`, body JSON, hoặc header `Authorization`), trình duyệt trước tiên gửi một request **preflight** `OPTIONS` để xin phép, và chỉ gửi request thật nếu server chấp thuận.

### Cấu hình trong ASP.NET Core

```csharp
builder.Services.AddCors(options =>
    options.AddPolicy("frontend", policy => policy
        .WithOrigins("http://localhost:5173", "https://app.shop.vn")
        .AllowAnyHeader()
        .AllowAnyMethod()));

var app = builder.Build();
app.UseCors("frontend");   // trước authentication và các endpoint
```

### Sự thật quan trọng

- CORS được thực thi bởi **trình duyệt**. Postman, curl và lời gọi giữa các server bỏ qua nó, đó là lý do "chạy được trên Postman".
- Nó được sửa ở **server** (hoặc bằng cách phục vụ frontend và API từ cùng một origin, hoặc dùng proxy khi phát triển). Không gì trong code frontend vượt qua được nó.
- CORS **không phải** bảo mật cho API. Nó không ngăn ai gọi API của bạn trực tiếp; xác thực và phân quyền mới làm việc đó.
- `AllowAnyOrigin()` cùng với credentials (cookie) là không được phép, và cho phép mọi origin kèm cookie dù sao cũng rất nguy hiểm.

# Common mistakes

- Cố sửa CORS trong code React hoặc thêm `Access-Control-Allow-Origin` vào request.
- Theo phản xạ dùng `AllowAnyOrigin()` ở production.
- Gọi `UseCors` sai vị trí trong thứ tự middleware.
- Tin rằng CORS bảo vệ API khỏi các client không phải trình duyệt.

# In practice

Bạn sẽ gặp CORS ở project full-stack đầu tiên. Hãy sửa bằng một policy có tên liệt kê đúng các origin frontend thật, hoặc dùng proxy của dev server Vite khi phát triển để trình duyệt chỉ nói chuyện với một origin.

# Question: cors-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
CORS là gì, vì sao trình duyệt thực thi nó, và vì sao cùng một lời gọi API chạy được trên Postman nhưng lỗi trên trình duyệt?

## Answer
Trình duyệt thực thi same-origin policy: JavaScript từ một origin, tức scheme, host và port, mặc định không được đọc response từ origin khác. Điều đó bảo vệ người dùng, vì một site độc hại không thể dùng trình duyệt đang đăng nhập của người dùng để đọc dữ liệu từ site khác. CORS, Cross-Origin Resource Sharing, cho phép server nới lỏng điều đó bằng cách gửi các header như `Access-Control-Allow-Origin` liệt kê những origin được đọc response của nó; với request không đơn giản, trình duyệt gửi một request preflight `OPTIONS` để hỏi trước. Postman không phải trình duyệt và không thực thi same-origin policy, nên nó bỏ qua hoàn toàn CORS. Điều đó cũng cho thấy CORS không phải biện pháp bảo mật cho bản thân API; nó chỉ quy định những gì trình duyệt cho phép trang web đọc.

## Key points
- Origin là scheme + host + port
- Same-origin policy bảo vệ người dùng trong trình duyệt
- Server cho phép origin bằng header; preflight cho request không đơn giản
- Postman bỏ qua vì chỉ trình duyệt mới thực thi

## Why it matters
Gần như fresher nào cũng gặp lỗi CORS ở project full-stack đầu tiên.

# Question: cors-fix
intent: Debugging
format: SingleChoice
difficulty: 2
parent: cors-explain

## Prompt
Ứng dụng React của bạn ở `http://localhost:5173` gặp lỗi CORS khi gọi API ASP.NET Core. Cách sửa đúng là gì?

## Choices
- [ ] Thêm header `Access-Control-Allow-Origin` vào request `fetch` :: Đó là header của response; trình duyệt quyết định dựa trên những gì server trả về.
- [x] Cấu hình một CORS policy trên API cho phép `http://localhost:5173`, và gọi `UseCors` trong pipeline :: Server phải khai báo những origin nào được đọc response của nó.
- [ ] Tắt CORS trong trình duyệt :: Việc đó chỉ che giấu vấn đề trên máy bạn và không an toàn.

## Answer
Cấu hình CORS ở server: thêm một policy với `WithOrigins("http://localhost:5173")` và gọi `app.UseCors(...)` trước authentication và các endpoint. Ngoài ra, có thể dùng proxy của Vite khi phát triển để trình duyệt chỉ nói chuyện với một origin.

## Key points
- CORS được sửa ở server
- Cho phép đúng origin cụ thể

## Why it matters
Kiểm tra bạn biết chỗ nào cần sửa.
