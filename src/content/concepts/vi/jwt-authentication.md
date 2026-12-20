---
summary: Với xác thực JWT, endpoint đăng nhập kiểm tra thông tin đăng nhập và cấp một token đã ký, sống ngắn; API kiểm tra chữ ký, issuer, audience và thời hạn của token ở mọi request. Refresh token giúp gia hạn quyền truy cập mà không phải hỏi lại mật khẩu.
---

# Lesson

### 1. Kiểm tra token gửi đến

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(o =>
    {
        var jwt = builder.Configuration.GetSection("Jwt");
        o.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,  ValidIssuer = jwt["Issuer"],
            ValidateAudience = true, ValidAudience = jwt["Audience"],
            ValidateLifetime = true, ClockSkew = TimeSpan.FromSeconds(30),
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["SigningKey"]!)),
        };
    });
builder.Services.AddAuthorization();

app.UseAuthentication();
app.UseAuthorization();
```

Middleware đọc `Authorization: Bearer <token>`, kiểm tra **chữ ký** (không bị sửa), **issuer** và **audience** (token dành cho API này), và **thời hạn**, rồi điền các claim của token vào `HttpContext.User`. Token không hợp lệ hoặc thiếu ở endpoint `[Authorize]` sẽ nhận **401**.

### 2. Cấp token khi đăng nhập

```csharp
[HttpPost("login"), AllowAnonymous]
public async Task<IActionResult> Login(LoginRequest req)
{
    var user = await _users.FindByEmailAsync(req.Email);
    if (user is null || !_hasher.Verify(user, req.Password))
        return Unauthorized();                                  // cùng một câu trả lời cho cả hai trường hợp

    var claims = new[]
    {
        new Claim(JwtRegisteredClaimNames.Sub, user.Id.ToString()),
        new Claim(ClaimTypes.Role, user.Role),
    };
    var creds = new SigningCredentials(_signingKey, SecurityAlgorithms.HmacSha256);
    var token = new JwtSecurityToken(_issuer, _audience, claims,
        expires: DateTime.UtcNow.AddMinutes(15), signingCredentials: creds);

    return Ok(new { accessToken = new JwtSecurityTokenHandler().WriteToken(token) });
}
```

Đọc thông tin người dùng sau đó: `User.FindFirstValue(ClaimTypes.NameIdentifier)` (claim `sub`, được ánh xạ mặc định).

### 3. Refresh token

Access token nên sống ngắn (vài phút) vì khó thu hồi. **Refresh token** là một giá trị ngẫu nhiên dài, lưu phía server (đã hash) kèm thời hạn. Khi access token hết hạn, client đổi refresh token lấy một cặp mới; server **xoay vòng (rotate)** nó (vô hiệu hoá cái cũ) và có thể thu hồi khi đăng xuất hoặc bị đánh cắp.

### Danh sách kiểm tra bảo mật

- Signing key là một secret ngẫu nhiên dài lấy từ cấu hình, không bao giờ nằm trong repository.
- Giữ claim ở mức tối thiểu; payload ai cũng đọc được.
- Trả cùng một lỗi cho "email không tồn tại" và "sai mật khẩu", và giới hạn tần suất (rate limit) endpoint đăng nhập.
- Luôn dùng HTTPS. Với ứng dụng trình duyệt, ưu tiên cookie `HttpOnly` hơn `localStorage` để giảm rủi ro bị XSS đánh cắp.
- Cân nhắc dùng identity provider (Entra ID, Auth0, Keycloak) hoặc ASP.NET Core Identity thay vì tự viết mọi thứ.

# Common mistakes

- Tắt kiểm tra issuer, audience hoặc thời hạn để "cho chạy được".
- Signing key ngắn, hard-code trong source control.
- Access token sống lâu mà không có chiến lược refresh hay thu hồi.
- Lưu dữ liệu nhạy cảm trong claim.
- Để lộ việc email có tồn tại hay không qua các lỗi đăng nhập khác nhau.

# In practice

Người phỏng vấn thường yêu cầu bạn trình bày luồng xác thực trong project của mình từ đầu đến cuối. Mô tả được bước đăng nhập, nội dung token, middleware kiểm tra những gì, xử lý hết hạn ra sao và key được lưu ở đâu chính là điều họ muốn nghe.

# Question: jwt-flow
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Hãy giải thích xác thực JWT hoạt động thế nào trong một API ASP.NET Core, từ lúc đăng nhập đến một request được phân quyền.

## Answer
Client gửi thông tin đăng nhập tới endpoint login. Server tìm người dùng, kiểm tra mật khẩu với hash đã lưu, nếu đúng thì tạo một JWT chứa vài claim như ID người dùng và role, cùng issuer, audience và thời hạn ngắn, ký bằng secret key lấy từ cấu hình. Client gửi token trong header `Authorization: Bearer` ở các request sau. Middleware JWT bearer, thêm bằng `AddAuthentication().AddJwtBearer` và `UseAuthentication`, kiểm tra chữ ký, issuer, audience và thời hạn; nếu hợp lệ thì điền các claim vào `HttpContext.User`. Sau đó `UseAuthorization` cùng attribute `[Authorize]` hoặc policy quyết định quyền truy cập, trả 401 khi thiếu hoặc sai token và 403 khi không đủ quyền. Vì access token khó thu hồi, chúng được để sống ngắn và gia hạn bằng refresh token được lưu và xoay vòng phía server.

## Key points
- Đăng nhập kiểm tra hash mật khẩu và cấp token đã ký
- Claim, issuer, audience, thời hạn ngắn
- Header Bearer ở mỗi request
- Middleware kiểm tra chữ ký, issuer, audience, thời hạn
- 401 và 403; refresh token để gia hạn

## Why it matters
Hầu như project API nào cũng dùng xác thực bằng token; bạn sẽ được hỏi giải thích nó.

# Question: jwt-validation
intent: Debugging
format: SingleChoice
difficulty: 2
parent: jwt-flow

## Prompt
Một lập trình viên đặt `ValidateLifetime = false` vì token "cứ hết hạn khi đang test". Hậu quả ở production là gì?

## Choices
- [ ] Không sao, vì chữ ký vẫn được kiểm tra :: Chữ ký hợp lệ trên một token cũ không chứng minh được token đó vẫn nên được chấp nhận.
- [x] Token hết hạn được chấp nhận mãi mãi, nên một token bị lộ không bao giờ hết tác dụng :: Đúng. Hãy sửa cách test hoặc thời hạn token, không phải tắt kiểm tra.
- [ ] Người dùng bị đăng xuất ngay lập tức :: Ngược lại: token không bao giờ hết hạn.

## Answer
Không kiểm tra thời hạn thì mọi token từng được cấp đều có hiệu lực vô thời hạn. Một token bị đánh cắp trở thành chìa khoá vĩnh viễn. Hãy giữ kiểm tra và dùng refresh token, hoặc đặt thời hạn dài hơn khi test ở môi trường development.

## Key points
- Token hết hạn vẫn được chấp nhận
- Token bị lộ không bao giờ hết hạn

## Why it matters
Kiểm tra xem bạn có hiểu mỗi bước kiểm tra bảo vệ điều gì không.
