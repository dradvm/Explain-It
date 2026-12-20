---
summary: Mật khẩu phải được lưu dưới dạng hash chậm có salt, không bao giờ mã hoá hay để dạng văn bản thường. ASP.NET Core Identity cung cấp điều đó cùng với người dùng, role, khoá tài khoản, xác nhận email và đặt lại mật khẩu, để bạn không phải tự xây bảo mật tài khoản.
---

# Lesson

### Mật khẩu phải được lưu thế nào

| Cách làm | Vấn đề |
|---|---|
| Văn bản thường | Ai đọc được database, hay một bản backup, là có mọi mật khẩu |
| Mã hoá | Đảo ngược được: ai có key là có mọi mật khẩu |
| Hash nhanh (MD5, SHA-256) | GPU thử hàng tỷ lần đoán mỗi giây; mật khẩu giống nhau cho ra hash giống nhau |
| **Hash chậm có salt (PBKDF2, bcrypt, Argon2)** | Mỗi lần đoán được cố tình làm tốn kém và hash của mỗi người dùng là duy nhất |

**Salt** là dữ liệu ngẫu nhiên lưu cùng mỗi hash, nên hai người dùng cùng mật khẩu `123456` sẽ có hash khác nhau và các bảng tính sẵn kiểu "rainbow table" trở nên vô dụng. **Work factor** (số vòng lặp) làm mỗi lần đoán chậm lại và có thể tăng dần khi phần cứng mạnh lên.

Khi đăng nhập, server hash mật khẩu được gửi lên với salt đã lưu rồi so sánh kết quả. Nó **không bao giờ** cần giải mã gì cả, và không ai, kể cả admin, xem được mật khẩu.

### ASP.NET Core Identity

```csharp
builder.Services.AddDbContext<AppDbContext>(...);
builder.Services.AddIdentityCore<AppUser>(o =>
    {
        o.Password.RequiredLength = 10;
        o.Lockout.MaxFailedAccessAttempts = 5;
        o.User.RequireUniqueEmail = true;
    })
    .AddRoles<IdentityRole>()
    .AddEntityFrameworkStores<AppDbContext>();
```

Nó cung cấp cho bạn:

- `UserManager<TUser>`: tạo người dùng, hash và kiểm tra mật khẩu (mặc định PBKDF2), quản lý role và claim.
- `SignInManager<TUser>`: đăng nhập kèm **khoá tài khoản (lockout)** sau nhiều lần sai liên tiếp.
- Token xác nhận email và đặt lại mật khẩu, xác thực hai lớp.
- Các bảng database thông qua EF Core.

Sau khi đăng nhập, bạn có thể cấp cookie (mặc định cho ứng dụng web) hoặc JWT, và các phiên bản gần đây có sẵn endpoint API (`MapIdentityApi`).

### Những điều cơ bản khác về bảo mật tài khoản

- Thông báo lỗi chung chung: "Email hoặc mật khẩu không đúng".
- Rate limiting và lockout để chống brute force.
- Link đặt lại mật khẩu dùng một lần, sống ngắn và chỉ gửi tới email đã đăng ký.
- Không bao giờ log mật khẩu hay token đặt lại mật khẩu.

### Hoặc giao cho bên khác

Với nhiều sản phẩm, một identity provider bên ngoài (Microsoft Entra ID, Google, Auth0, Keycloak) lo toàn bộ đăng nhập, MFA và lưu mật khẩu, còn API của bạn chỉ kiểm tra token.

# Common mistakes

- Hash mật khẩu bằng MD5 hoặc SHA-256, hoặc mã hoá chúng.
- Tự viết thuật toán hash thay vì dùng giải pháp đã được kiểm chứng.
- Gửi email chứa mật khẩu cho người dùng hoặc lưu "gợi ý mật khẩu".
- Thông báo lỗi khác nhau làm lộ email nào đã đăng ký.
- Không có lockout hay rate limiting ở trang đăng nhập.

# In practice

Bạn hiếm khi tự viết code hash: bạn dùng `PasswordHasher` của Identity hoặc một identity provider. Điều người phỏng vấn muốn là bạn hiểu vì sao mật khẩu phải được hash có salt, vì sao hash chậm lại quan trọng, và bạn sẽ không bao giờ lưu hay log chúng.

# Question: idp-hash
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Ứng dụng nên lưu mật khẩu người dùng thế nào, và vì sao không mã hoá chúng hay dùng SHA-256?

## Answer
Mật khẩu nên được lưu dưới dạng hash chậm có salt, dùng thuật toán thiết kế riêng cho mật khẩu như PBKDF2, bcrypt hoặc Argon2; password hasher của ASP.NET Core Identity làm việc này. Salt ngẫu nhiên cho mỗi người dùng khiến mật khẩu giống nhau tạo ra hash khác nhau và các bảng tính sẵn trở nên vô dụng, còn work factor cao làm mỗi lần đoán tốn kém. Khi đăng nhập, server hash mật khẩu gửi lên với salt đã lưu rồi so sánh. Mã hoá có thể đảo ngược, nên ai lấy được key sẽ khôi phục được mọi mật khẩu, và dù sao ứng dụng cũng không bao giờ cần mật khẩu gốc. SHA-256 là hash đa dụng tốc độ cao, nên kẻ tấn công có GPU có thể thử hàng tỷ lần mỗi giây trên database bị lộ.

## Key points
- Hash mật khẩu chậm có salt (PBKDF2, bcrypt, Argon2)
- Salt làm mỗi hash là duy nhất
- Work factor làm chậm việc đoán
- Mã hoá có thể đảo ngược
- Hash nhanh dễ bị brute force

## Why it matters
Câu hỏi bảo mật nền tảng được hỏi ở mọi vị trí backend.

# Question: idp-enumeration
intent: Scenario
format: SingleChoice
difficulty: 2

## Prompt
Trang đăng nhập hiển thị "Không có tài khoản với email này" hoặc "Sai mật khẩu" tuỳ theo lỗi nào xảy ra. Vấn đề bảo mật là gì?

## Choices
- [ ] Nó chậm hơn so với một thông báo duy nhất :: Hiệu năng không phải vấn đề.
- [x] Nó cho kẻ tấn công biết email nào đã được đăng ký (account enumeration), giúp tấn công có chủ đích dễ hơn :: Hãy dùng một thông báo chung cho cả hai trường hợp.
- [ ] Nó lưu mật khẩu dưới dạng văn bản thường :: Thông báo không tiết lộ cách lưu trữ.

## Answer
Thông báo khác nhau cho phép dò tài khoản: kẻ tấn công thử một danh sách email để tìm tài khoản thật, rồi nhắm vào chúng bằng cách đoán mật khẩu hoặc phishing. Hãy hiển thị "Email hoặc mật khẩu không đúng" cho cả hai, và áp dụng cùng tư duy cho luồng đăng ký và đặt lại mật khẩu.

## Key points
- Dò tài khoản (account enumeration)
- Một thông báo chung

## Why it matters
Một lỗ hổng bảo mật tinh vi nhưng phổ biến.
