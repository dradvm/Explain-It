---
summary: SQL injection xảy ra khi input của người dùng được nối vào chuỗi SQL, cho phép kẻ tấn công thay đổi chính câu truy vấn. Truy vấn có tham số, thứ EF Core dùng mặc định, là cách sửa.
---

# Lesson

```csharp
// Có lỗ hổng
var sql = "SELECT * FROM Users WHERE Email = '" + email + "' AND Password = '" + password + "'";
```

Nếu kẻ tấn công gõ `' OR 1=1 --` vào ô email, câu truy vấn trở thành:

```sql
SELECT * FROM Users WHERE Email = '' OR 1=1 --' AND Password = '...'
```

`OR 1=1` luôn đúng và `--` biến phần còn lại thành chú thích: họ đăng nhập thành người dùng đầu tiên mà không cần mật khẩu. Với input khác, họ có thể đọc bảng khác (`UNION SELECT ...`), sửa dữ liệu, hoặc xoá bảng.

### Nguyên nhân

Input của người dùng bị coi là **code SQL** thay vì **dữ liệu**.

### Cách sửa: truy vấn có tham số

Gửi câu truy vấn và các giá trị riêng biệt. Database không bao giờ diễn giải giá trị như SQL:

```csharp
using var cmd = new SqlCommand(
    "SELECT Id, Email FROM Users WHERE Email = @email", connection);
cmd.Parameters.AddWithValue("@email", email);
```

### EF Core và Dapper

- Truy vấn LINQ luôn có tham số: `db.Users.Where(u => u.Email == email)`.
- `FromSqlInterpolated` và `FromSql($"... {email}")` biến các giá trị nội suy thành tham số: an toàn.
- `FromSqlRaw("... " + email)` với phép nối chuỗi là **có lỗ hổng**. Hãy dùng tham số với nó.
- Dapper: `conn.QueryAsync<User>("... WHERE Email = @Email", new { Email = email })`.

### Những gì tham số không làm được

Tham số thay thế **giá trị**, không phải định danh. Nếu người dùng chọn cột để sắp xếp, đừng nối chuỗi; hãy ánh xạ qua một danh sách cho phép:

```csharp
var column = sortBy switch { "name" => "Name", "date" => "CreatedAt", _ => "Id" };
```

### Phòng thủ nhiều lớp

- Chạy ứng dụng với tài khoản database chỉ có những quyền cần thiết, không bao giờ dùng `sa`.
- Không hiển thị lỗi database thô cho người dùng.
- Validate input, dù validation không thay thế được tham số.
- Lưu mật khẩu dưới dạng hash (ví dụ với ASP.NET Core Identity), không bao giờ ở dạng văn bản thuần.

# Common mistakes

- Nghĩ tự escape dấu nháy là đủ.
- Giả định ORM làm mọi câu SQL thô đều an toàn.
- Nối tên cột hoặc chiều sắp xếp từ input người dùng.
- Kết nối bằng tài khoản quản trị.

# In practice

Với EF Core và LINQ, bạn được bảo vệ mặc định. Injection xuất hiện khi ai đó chuyển sang SQL thô với phép nối chuỗi, thường ở các báo cáo hay tính năng tìm kiếm "làm nhanh", nên hãy đặc biệt cẩn thận ở đó và khi review code.

# Question: sqli-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
SQL injection là gì, và bạn ngăn chặn nó thế nào?

## Answer
SQL injection là kiểu tấn công khi input người dùng được nối trực tiếp vào chuỗi SQL, nên input được chế tạo đặc biệt sẽ thay đổi chính câu truy vấn. Ví dụ, nhập `' OR 1=1 --` vào form đăng nhập có thể khiến mệnh đề `WHERE` luôn đúng và biến phần kiểm tra mật khẩu thành chú thích, cho phép kẻ tấn công đăng nhập, đọc dữ liệu khác, hoặc sửa và xoá nó. Biện pháp chính là truy vấn có tham số: văn bản SQL và các giá trị được gửi riêng, nên database luôn coi input là dữ liệu, không bao giờ là code. Truy vấn LINQ và `FromSqlInterpolated` của EF Core được tham số hoá tự động. Thêm các lớp phòng thủ: dùng tài khoản database quyền tối thiểu, tránh hiển thị lỗi thô, và dùng danh sách cho phép cho những thứ không thể là tham số, như tên cột.

## Key points
- Input nối vào SQL làm thay đổi câu truy vấn
- Ví dụ cụ thể như `' OR 1=1 --`
- Truy vấn có tham số là cách sửa
- LINQ của EF Core an toàn mặc định
- Phòng thủ nhiều lớp: quyền tối thiểu, danh sách cho phép

## Why it matters
Lỗ hổng web nổi tiếng nhất; mọi ứng viên backend đều được mong đợi biết nó.

# Question: sqli-spot
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: sqli-explain

## Prompt
Truy vấn EF Core nào sau đây có lỗ hổng SQL injection, biết `name` đến từ người dùng?

## Choices
- [ ] `db.Products.Where(p => p.Name.Contains(name))` :: Truy vấn LINQ luôn có tham số.
- [ ] `db.Products.FromSqlInterpolated($"SELECT * FROM Products WHERE Name = {name}")` :: Giá trị nội suy trở thành tham số.
- [x] `db.Products.FromSqlRaw("SELECT * FROM Products WHERE Name = '" + name + "'")` :: Input được nối vào văn bản SQL, nên nó có thể thay đổi câu truy vấn.

## Answer
Phiên bản `FromSqlRaw` dùng phép nối chuỗi có lỗ hổng, vì input của người dùng trở thành một phần văn bản SQL. LINQ và `FromSqlInterpolated` gửi giá trị dưới dạng tham số.

## Key points
- Nối chuỗi là mối nguy
- Các method nội suy của EF Core tham số hoá

## Why it matters
Cho thấy bạn phát hiện được rủi ro trong code ORM thực tế.
