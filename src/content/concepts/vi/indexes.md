---
summary: Index là một cấu trúc tra cứu đã sắp xếp cho phép database tìm dòng mà không cần quét cả bảng. Nó tăng tốc đọc trên các cột được đánh index nhưng tốn bộ nhớ lưu trữ và làm chậm ghi. Một bảng có một clustered index và có thể có nhiều non-clustered index.
---

# Lesson

Không có index, `SELECT * FROM Users WHERE Email = 'lan@shop.vn'` khiến database đọc mọi dòng: một **table scan**, O(n). Với index trên `Email`, nó đi qua một **B-tree** đã sắp xếp trong vài bước, khoảng O(log n), giống như dùng mục lục ở cuối sách.

```sql
CREATE INDEX IX_Users_Email ON Users(Email);
CREATE UNIQUE INDEX UX_Users_Email ON Users(Email);  -- đồng thời đảm bảo tính duy nhất
```

### Clustered và non-clustered (SQL Server)

- **Clustered index:** chính các dòng của bảng được lưu theo thứ tự này. Chỉ có thể có **một**. Mặc định khoá chính là clustered.
- **Non-clustered index:** một cấu trúc riêng chứa các cột được đánh index cộng con trỏ về dòng. Một bảng có thể có nhiều.

Nếu non-clustered index không chứa đủ mọi cột truy vấn cần, database phải **lookup** thêm để lấy chúng. Một **covering index** bao gồm luôn các cột đó:

```sql
CREATE INDEX IX_Orders_Customer ON Orders(CustomerId) INCLUDE (Total, CreatedAt);
```

### Index kết hợp và thứ tự cột

Index trên `(CustomerId, CreatedAt)` giúp các truy vấn lọc theo `CustomerId`, hoặc theo `CustomerId` và `CreatedAt`, nhưng không giúp khi lọc riêng `CreatedAt`, giống như danh bạ sắp theo họ rồi tên không thể tìm nhanh mọi người tên "Lan".

### Khi index không được dùng

- Áp hàm lên cột: `WHERE YEAR(CreatedAt) = 2026`. Hãy viết lại thành khoảng: `CreatedAt >= '2026-01-01' AND CreatedAt < '2027-01-01'`.
- Ký tự đại diện ở đầu: `WHERE Name LIKE '%an'`.
- Cột có độ chọn lọc rất thấp, nơi hầu hết dòng đều khớp.

### Chi phí

Mỗi `INSERT`, `UPDATE` và `DELETE` cũng phải cập nhật mọi index, và index tốn đĩa và bộ nhớ. Hãy đánh index các cột bạn thực sự lọc, join hoặc sắp xếp, như khoá ngoại và cột tra cứu, không phải mọi cột.

### Đo lường

Xem **execution plan** để biết truy vấn dùng seek (tốt) hay scan, và thêm index dựa trên các truy vấn chậm thực tế.

# Common mistakes

- Đánh index mọi cột "cho chắc".
- Bọc cột có index trong hàm ở `WHERE`.
- Sai thứ tự cột trong index kết hợp.
- Quên index trên các cột khoá ngoại dùng trong join.

# In practice

Nguyên nhân phổ biến nhất khiến một trang trong ứng dụng CRUD chậm là thiếu index trên cột dùng trong `WHERE` hoặc `JOIN`. EF Core cho phép khai báo index bằng `HasIndex(...)` trong model, và migration tạo ra chúng.

# Question: idx-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Index trong database là gì, nó tăng tốc truy vấn thế nào, và nó tốn gì?

## Answer
Index là một cấu trúc dữ liệu riêng, đã sắp xếp, thường là B-tree, được xây trên một hoặc nhiều cột, trỏ tới các dòng trong bảng. Thay vì quét mọi dòng để tìm kết quả khớp, database đi qua cây trong vài bước, khoảng O(log n) thay vì O(n), giống như dùng mục lục sách thay vì đọc từng trang. Chi phí là mỗi lần chèn, cập nhật và xoá cũng phải cập nhật từng index, nên ghi chậm hơn, và index tốn bộ nhớ lưu trữ. Vì vậy tôi đánh index các cột mà truy vấn thực sự lọc, join hoặc sắp xếp, như khoá ngoại và tra cứu email, và kiểm tra execution plan thay vì đánh index mọi thứ.

## Key points
- Cấu trúc đã sắp xếp (B-tree) trỏ tới các dòng
- Tránh quét toàn bảng: O(log n) so với O(n)
- Làm chậm ghi và tốn bộ nhớ lưu trữ
- Đánh index cột dùng trong WHERE, JOIN, ORDER BY

## Why it matters
Index là chủ đề hiệu năng database thực tế nhất với fresher.

# Question: idx-clustered
intent: Comparison
format: OpenEnded
difficulty: 2
parent: idx-explain

## Prompt
Khác biệt giữa clustered index và non-clustered index là gì?

## Answer
Clustered index xác định thứ tự vật lý mà các dòng của bảng được lưu, nên chính dữ liệu bảng là tầng lá của index; vì các dòng chỉ có thể lưu theo một thứ tự, một bảng có tối đa một clustered index, trong SQL Server mặc định là khoá chính. Non-clustered index là một cấu trúc riêng chứa các cột được đánh index và con trỏ về dòng, tức clustered key, nên một bảng có thể có nhiều. Đọc các cột không có trong non-clustered index cần thêm một lần lookup vào bảng, đó là lý do covering index dùng `INCLUDE` để thêm các cột hay dùng.

## Key points
- Clustered xác định thứ tự lưu dòng
- Mỗi bảng chỉ một clustered
- Non-clustered là cấu trúc riêng có con trỏ, có thể có nhiều
- Lookup và covering index

## Why it matters
Câu hỏi tiếp theo tiêu chuẩn trong phỏng vấn SQL Server.

# Question: idx-not-used
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
`Orders.CreatedAt` có index, nhưng `SELECT * FROM Orders WHERE YEAR(CreatedAt) = 2026` vẫn quét toàn bảng. Vì sao?

## Choices
- [ ] Index không hoạt động trên cột ngày tháng :: Ngày tháng đánh index bình thường.
- [x] Áp hàm lên cột ngăn index seek; hãy viết lại thành khoảng ngày :: Database không thể dùng thứ tự đã sắp xếp của `CreatedAt` khi đi qua `YEAR(...)`.
- [ ] `SELECT *` luôn vô hiệu hoá index :: Nó có thể thêm lookup nhưng không ngăn seek.

## Answer
Bọc cột trong `YEAR()` nghĩa là database phải tính hàm cho từng dòng, nên không thể seek trên index. Viết lại thành `CreatedAt >= '2026-01-01' AND CreatedAt < '2027-01-01'` cho phép nó dùng index.

## Key points
- Hàm trên cột có index chặn seek
- Viết lại thành khoảng

## Why it matters
Một lỗi hiệu năng thực tế rất phổ biến.
