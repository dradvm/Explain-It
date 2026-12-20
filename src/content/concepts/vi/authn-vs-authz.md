---
summary: Authentication trả lời câu hỏi "bạn là ai?"; authorization trả lời "bạn được phép làm gì?". Xác thực thất bại trả về 401, phân quyền thất bại trả về 403. ASP.NET Core xử lý cả hai qua middleware, attribute và policy.
---

# Lesson

- **Authentication (AuthN, xác thực):** kiểm tra danh tính. Đăng nhập bằng mật khẩu, cookie, JWT hay đăng nhập bằng Google chứng minh người gọi *là ai*.
- **Authorization (AuthZ, phân quyền):** quyết định quyền hạn. Biết bạn là ai rồi, bạn *có được phép* làm việc này không?

Xác thực luôn đến trước: bạn không thể quyết định ai đó được làm gì khi chưa biết họ là ai.

### Mã trạng thái

- **401 Unauthorized:** chưa được xác thực (không có token, token hết hạn hoặc không hợp lệ). Cái tên dễ gây hiểu lầm; thực ra nó nghĩa là "chưa xác thực".
- **403 Forbidden:** đã xác thực, nhưng không được phép.

### Trong ASP.NET Core

```csharp
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(/* issuer, audience, signing key */);
builder.Services.AddAuthorization(options =>
    options.AddPolicy("CanRefund", p => p.RequireRole("Admin", "Support")));

app.UseAuthentication();   // ai đang gọi? điền vào HttpContext.User
app.UseAuthorization();    // họ có được vào endpoint này không?
```

```csharp
[Authorize]                         // mọi người dùng đã xác thực
public class OrdersController : ControllerBase
{
    [HttpPost("{id}/refund")]
    [Authorize(Policy = "CanRefund")] // phân quyền theo role thông qua policy
    public IActionResult Refund(int id) { /* ... */ }

    [AllowAnonymous]
    [HttpGet("public-stats")]
    public IActionResult Stats() { /* ... */ }
}
```

`UseAuthentication` phải đứng trước `UseAuthorization`.

### Các kiểu phân quyền

- **Theo role:** "Admin được làm X".
- **Theo claim hoặc policy:** "người dùng có claim `department=finance`", "người dùng trên 18 tuổi".
- **Theo tài nguyên:** "chỉ chủ đơn hàng mới xem được nó". Attribute không thể biết bạn đang nói tới đơn hàng nào, nên hãy kiểm tra quyền sở hữu trong code, ví dụ lọc truy vấn theo ID của người dùng hiện tại.

### Mật khẩu

Không bao giờ lưu mật khẩu dạng văn bản thường hoặc bằng hash nhanh như MD5 hay SHA-256. Hãy dùng thuật toán chậm có salt như PBKDF2, bcrypt hoặc Argon2. ASP.NET Core Identity làm việc này giúp bạn.

# Common mistakes

- Dùng lẫn lộn 401 và 403.
- Cho rằng chỉ `[Authorize]` là đủ bảo vệ dữ liệu khỏi những người dùng đã đăng nhập khác.
- Đặt `UseAuthorization` trước `UseAuthentication`.
- Ẩn nút admin trên giao diện nhưng không kiểm tra quyền ở server.
- Tự viết cách hash mật khẩu.

# In practice

Phần lớn ứng dụng dùng ASP.NET Core Identity hoặc identity provider bên ngoài để xác thực, role hoặc policy cho quyền hạn tổng quát, và kiểm tra quyền sở hữu trong truy vấn cho quyền truy cập từng bản ghi. Server phải thực thi mọi quy tắc; giao diện chỉ phản ánh chúng.

# Question: auth-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Authentication và authorization khác nhau thế nào? Mã trạng thái HTTP nào đi với mỗi loại?

## Answer
Authentication kiểm tra người gọi là ai, ví dụ bằng cách kiểm tra mật khẩu, cookie phiên hoặc JWT. Authorization quyết định danh tính đã xác thực đó được phép làm gì, như người dùng này có được hoàn tiền đơn hàng hay xem một bản ghi cụ thể không. Xác thực diễn ra trước. Khi request chưa được xác thực, vì token bị thiếu, không hợp lệ hoặc hết hạn, API trả về 401 Unauthorized, dù tên gọi vậy nhưng nghĩa là chưa xác thực. Khi người dùng đã xác thực nhưng thiếu quyền, nó trả về 403 Forbidden. Trong ASP.NET Core, `UseAuthentication` xác lập người dùng còn `UseAuthorization` cùng attribute `[Authorize]` và policy thực thi quyền hạn.

## Key points
- Authentication: bạn là ai
- Authorization: bạn được làm gì
- 401 khi chưa xác thực, 403 khi bị cấm
- Thứ tự: xác thực trước

## Why it matters
Một câu hỏi phỏng vấn web gần như phổ quát.

# Question: auth-status
intent: Application
format: SingleChoice
difficulty: 1
parent: auth-explain

## Prompt
Một khách hàng đã đăng nhập với token hợp lệ gọi `DELETE /api/products/5`, endpoint yêu cầu role Admin. API nên trả về gì?

## Choices
- [ ] 401 Unauthorized :: Người gọi đã được xác thực; danh tính của họ đã biết.
- [x] 403 Forbidden :: Đã xác thực, nhưng không được phép thực hiện hành động này.
- [ ] 404 Not Found :: Sản phẩm có tồn tại; vấn đề là quyền hạn.

## Answer
403 Forbidden. Token hợp lệ, nên người dùng đã được xác thực; họ chỉ không có role Admin cần cho hành động này. 401 dành cho thông tin đăng nhập bị thiếu hoặc không hợp lệ.

## Key points
- Danh tính hợp lệ, thiếu quyền: 403

## Why it matters
Kiểm tra xem bạn áp dụng đúng sự phân biệt hay không.
