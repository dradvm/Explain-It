---
summary: Program.cs dựng ứng dụng theo hai giai đoạn: đăng ký service, rồi cấu hình pipeline xử lý request. Kestrel là web server tích hợp sẵn, thường đặt sau một reverse proxy, và environment quyết định cấu hình nào được nạp.
---

# Lesson

Một project ASP.NET Core mới bắt đầu bằng một file duy nhất, `Program.cs`, gồm hai giai đoạn:

```csharp
var builder = WebApplication.CreateBuilder(args);

// Giai đoạn 1: đăng ký service vào DI container
builder.Services.AddControllers();
builder.Services.AddDbContext<ShopDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Shop")));
builder.Services.AddScoped<IOrderService, OrderService>();

var app = builder.Build();   // sau dòng này container bị khoá

// Giai đoạn 2: cấu hình pipeline middleware, theo đúng thứ tự
if (app.Environment.IsDevelopment()) app.UseSwagger();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();                   // bắt đầu lắng nghe request
```

### `CreateBuilder` chuẩn bị sẵn những gì

- **Configuration** từ `appsettings.json`, `appsettings.{Environment}.json`, user secrets (khi ở Development), biến môi trường và tham số dòng lệnh; nguồn sau ghi đè nguồn trước.
- **Logging** ra console và debug output.
- **DI container**.
- **Kestrel**, web server đa nền tảng được tích hợp sẵn trong ASP.NET Core.

### Kestrel và reverse proxy

Kestrel nhanh và có thể nhận request trực tiếp từ internet, nhưng môi trường production thường đặt một **reverse proxy** phía trước: IIS trên Windows, Nginx, load balancer của cloud, hoặc ingress của container. Proxy lo chứng chỉ TLS, cân bằng tải giữa nhiều instance và file tĩnh, rồi chuyển request vào Kestrel. Khi chạy sau proxy, cần thêm `UseForwardedHeaders` để ứng dụng thấy đúng IP và scheme thật của client.

### Environment

`ASPNETCORE_ENVIRONMENT` thường là `Development`, `Staging` hoặc `Production`. Nó quyết định file `appsettings.{Environment}.json` nào được nạp và cho phép code rẽ nhánh, ví dụ chỉ bật trang lỗi chi tiết và Swagger ở Development. Nếu không đặt, giá trị mặc định là **Production**.

### Generic host

Bên dưới, `WebApplication` được xây trên **generic host** của .NET, thứ cũng chạy console worker và background service. Nó quản lý khởi động, tắt an toàn (graceful shutdown), cấu hình, logging và DI theo cùng một cách cho mọi loại ứng dụng.

# Common mistakes

- Đăng ký service sau `builder.Build()`, việc này sẽ ném exception.
- Sắp xếp middleware sai thứ tự, ví dụ `UseAuthorization` đứng trước `UseAuthentication`.
- Để trang lỗi dành cho developer hoặc Swagger bật ở Production.
- Commit secret vào `appsettings.json` thay vì dùng user secrets hoặc biến môi trường.

# In practice

Khi tham gia một project mới, `Program.cs` chính là tấm bản đồ: nó liệt kê mọi service, các nguồn cấu hình và thứ tự pipeline. Đọc nó đầu tiên giúp bạn hiểu ứng dụng được lắp ráp thế nào.

# Question: host-program
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Hãy mô tả một file `Program.cs` điển hình của ASP.NET Core làm những gì, từ `CreateBuilder` đến `Run`.

## Answer
`WebApplication.CreateBuilder` tạo một builder với các mặc định hợp lý: configuration nạp từ các file appsettings, file theo environment, user secrets khi ở Development, biến môi trường và tham số dòng lệnh; logging; DI container; và web server Kestrel. Sau đó ta đăng ký service vào `builder.Services`, như controller, `DbContext` và các service của mình kèm vòng đời. `builder.Build()` tạo ra app, từ lúc này container không thể thay đổi nữa. Tiếp theo ta cấu hình pipeline middleware theo thứ tự: xử lý exception, chuyển hướng HTTPS, xác thực, phân quyền và map endpoint như `MapControllers`. Cuối cùng `app.Run()` cho Kestrel bắt đầu lắng nghe request.

## Key points
- Builder chuẩn bị configuration, logging, DI và Kestrel
- Đăng ký service trước khi Build
- Cấu hình middleware theo thứ tự sau khi Build
- Run bắt đầu lắng nghe request

## Why it matters
Cho thấy bạn hiểu một ứng dụng ASP.NET Core được lắp ráp thế nào, chứ không chỉ biết viết controller.

# Question: host-kestrel
intent: Conceptual
format: SingleChoice
difficulty: 2
parent: host-program

## Prompt
Vì sao khi triển khai production người ta thường đặt một reverse proxy như Nginx, IIS hay load balancer của cloud trước Kestrel?

## Choices
- [ ] Kestrel không tự xử lý được HTTP request :: Kestrel là một web server đầy đủ và có thể phục vụ request trực tiếp.
- [x] Proxy lo các việc như xử lý TLS, cân bằng tải giữa nhiều instance và bảo vệ ở biên, rồi chuyển tiếp vào Kestrel :: Đúng. Khi đó ứng dụng cần forwarded headers để thấy IP và scheme thật của client.
- [ ] Kestrel chỉ chạy được trên Windows :: Kestrel chạy đa nền tảng.

## Answer
Reverse proxy đảm nhận các việc ở biên: chứng chỉ TLS, phân phối lưu lượng cho nhiều instance, giới hạn request và đôi khi cả file tĩnh, cache. Kestrel chỉ tập trung chạy ứng dụng. Khi đứng sau proxy, `UseForwardedHeaders` giúp ứng dụng thấy IP gốc của client và scheme HTTPS.

## Key points
- Kestrel là server tích hợp đủ khả năng
- Proxy lo TLS, cân bằng tải và lớp biên

## Why it matters
Kết nối code với cách ứng dụng thực sự được triển khai.

# Question: host-env
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Ứng dụng chạy tốt ở máy local, nhưng sau khi deploy thì không kết nối được database, và log cho thấy nó dùng connection string trong `appsettings.json` thay vì trong `appsettings.Development.json`. Không ai đặt biến môi trường nào trên server. Chuyện gì đang xảy ra?

## Answer
Server chưa đặt `ASPNETCORE_ENVIRONMENT`, nên giá trị mặc định là Production. Ở Production, `appsettings.Development.json` không được nạp; chỉ có `appsettings.json` và `appsettings.Production.json` (nếu có). Ở local, launchSettings.json đặt environment là Development nên mới chạy được. Cách sửa không phải là đặt server production thành Development, vì làm vậy sẽ bật cả các tính năng chỉ dành cho development. Thay vào đó, cung cấp connection string production đúng cách: biến môi trường như `ConnectionStrings__Shop` đặt trên nền tảng hosting (ví dụ Render hoặc Railway), kho secret, hoặc `appsettings.Production.json` không chứa secret bị commit.

## Key points
- Environment mặc định là Production khi không đặt
- File cấu hình Development không được nạp ở Production
- launchSettings.json đặt Development ở local
- Cung cấp cấu hình production qua biến môi trường hoặc kho secret

## Why it matters
Một lỗi rất hay gặp trong lần deploy đầu tiên.
