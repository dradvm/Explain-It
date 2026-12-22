---
summary: ASP.NET Core gộp cấu hình từ các file appsettings, user secrets, biến môi trường và nhiều nguồn khác, nguồn sau thắng nguồn trước. Options pattern bind từng section vào class có kiểu để inject, và secret không bao giờ được đưa vào source control.
---

# Lesson

### Nguồn và thứ tự ưu tiên

`WebApplication.CreateBuilder` nạp cấu hình theo thứ tự sau (nguồn sau thắng):

1. `appsettings.json`
2. `appsettings.{Environment}.json`
3. User secrets (chỉ ở Development)
4. Biến môi trường
5. Tham số dòng lệnh

```json
{
  "ConnectionStrings": { "Shop": "Server=localhost;Database=Shop;Trusted_Connection=True" },
  "Email": { "SenderAddress": "no-reply@shop.vn", "SmtpHost": "localhost", "SmtpPort": 25 }
}
```

Key có dạng phân cấp: `Email:SmtpHost`. Trong biến môi trường, dùng hai dấu gạch dưới: `Email__SmtpHost=smtp.sendgrid.net`, đây là cách container và các nền tảng cloud ghi đè cấu hình.

### Đọc giá trị

```csharp
var cs = builder.Configuration.GetConnectionString("Shop");
var port = builder.Configuration.GetValue<int>("Email:SmtpPort");
```

Dùng trong `Program.cs` thì ổn, nhưng rải các key dạng chuỗi khắp các service sẽ dễ vỡ.

### Options pattern

```csharp
public sealed class EmailOptions
{
    public const string Section = "Email";
    [Required, EmailAddress] public string SenderAddress { get; init; } = "";
    [Required] public string SmtpHost { get; init; } = "";
    [Range(1, 65535)] public int SmtpPort { get; init; } = 25;
}

builder.Services.AddOptions<EmailOptions>()
    .Bind(builder.Configuration.GetSection(EmailOptions.Section))
    .ValidateDataAnnotations()
    .ValidateOnStart();           // lỗi ngay khi khởi động, không đợi đến email đầu tiên

public class EmailSender(IOptions<EmailOptions> options)
{
    private readonly EmailOptions _o = options.Value;
}
```

Có kiểu, có validation, dễ test (`Options.Create(new EmailOptions { ... })` trong unit test) và dễ tìm.

| Interface | Vòng đời | Nạp lại khi thay đổi |
|---|---|---|
| `IOptions<T>` | Singleton | Không |
| `IOptionsSnapshot<T>` | Scoped (theo request) | Có |
| `IOptionsMonitor<T>` | Singleton | Có, kèm thông báo thay đổi |

### Secret

- Development: `dotnet user-secrets set "Email:ApiKey" "..."`, lưu ngoài thư mục project.
- Production: biến môi trường đặt trên nền tảng hosting (Render, Railway), hoặc kho secret như Azure Key Vault hay AWS Secrets Manager ở hệ thống lớn hơn, không bao giờ là file được commit.
- Nếu lỡ commit một secret, hãy **đổi (rotate) nó**; xoá khỏi commit mới nhất không xoá được nó khỏi lịch sử.

# Common mistakes

- Commit mật khẩu, API key hoặc connection string có thông tin đăng nhập.
- Dùng một dấu gạch dưới trong tên biến môi trường.
- Đọc `IConfiguration["..."]` bằng chuỗi "thần chú" khắp nơi trong code.
- Không validate options, nên một lỗi gõ nhầm chỉ lộ ra thành lỗi runtime vài giờ sau.
- Inject `IOptionsSnapshot` vào một singleton.

# In practice

Ứng dụng thật nào cũng có cấu hình khác nhau theo môi trường: connection string, URL của API bên ngoài, feature flag. Một cách tổ chức gọn gàng là mỗi tính năng một class options, được validate khi khởi động, với secret lấy từ môi trường.

# Question: cfg-precedence
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
`appsettings.json` đặt `"Email:SmtpHost": "localhost"`. Trong container production, ứng dụng phải dùng `smtp.sendgrid.net`, và API key không được nằm trong repository. Bạn cấu hình thế nào?

## Answer
Tôi để giá trị mặc định không bí mật trong `appsettings.json`, hoặc đặt host production trong `appsettings.Production.json`, và ghi đè trong container bằng biến môi trường `Email__SmtpHost=smtp.sendgrid.net`; biến môi trường có độ ưu tiên cao hơn file JSON, và hai dấu gạch dưới tương ứng với dấu phân cách `:`. API key lấy từ biến môi trường như `Email__ApiKey` được đặt làm secret trên nền tảng hosting như Render hoặc Railway, không bao giờ từ file được commit; ở local tôi dùng `dotnet user-secrets`. Ứng dụng đọc tất cả qua class `EmailOptions` được bind bằng options pattern và có validation, kèm `ValidateOnStart` để thiếu key thì báo lỗi ngay khi khởi động.

## Key points
- Nguồn sau ghi đè nguồn trước; biến môi trường thắng JSON
- Hai dấu gạch dưới cho phân cấp
- Secret từ môi trường hoặc kho secret, local dùng user-secrets
- Class options có validation khi khởi động

## Why it matters
Cấu hình và quản lý secret là một phần của mọi lần triển khai.

# Question: cfg-options
intent: Comparison
format: SingleChoice
difficulty: 2

## Prompt
Một service scoped cần các cấu hình có thể thay đổi khi ứng dụng đang chạy, và muốn nhận giá trị mới ở mỗi request. Nó nên inject gì?

## Choices
- [ ] `IOptions<T>` :: Nó chỉ đọc một lần và không bao giờ nạp lại.
- [x] `IOptionsSnapshot<T>` :: Nó là scoped và được tính lại mỗi request, nên phản ánh cấu hình mới.
- [ ] Một bản sao static của cấu hình tạo lúc khởi động :: Thứ đó không bao giờ thay đổi và khó test.

## Answer
`IOptionsSnapshot<T>` là scoped và đọc lại cấu hình cho mỗi request. `IOptions<T>` là một ảnh chụp singleton lấy một lần; `IOptionsMonitor<T>` phù hợp với singleton cần thông báo khi thay đổi.

## Key points
- IOptions: một lần
- IOptionsSnapshot: theo request
- IOptionsMonitor: singleton có thông báo thay đổi

## Why it matters
Kiểm tra hiểu biết chi tiết về options pattern.
