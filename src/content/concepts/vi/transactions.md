---
summary: Transaction gom nhiều thao tác database lại để chúng cùng thành công hoặc cùng thất bại. ACID mô tả các đảm bảo của nó, và mức isolation quyết định các transaction đồng thời thấy được bao nhiêu công việc của nhau.
---

# Lesson

Chuyển tiền nghĩa là hai lệnh update. Nếu server crash giữa chúng, tiền biến mất:

```sql
BEGIN TRANSACTION;
UPDATE Accounts SET Balance = Balance - 100000 WHERE Id = 1;
UPDATE Accounts SET Balance = Balance + 100000 WHERE Id = 2;
COMMIT;      -- cả hai thay đổi cùng trở nên vĩnh viễn
-- khi có bất kỳ lỗi nào: ROLLBACK, và không thay đổi nào xảy ra
```

### ACID

- **Atomicity (tính nguyên tử):** mọi thao tác cùng thành công, hoặc không thao tác nào.
- **Consistency (tính nhất quán):** database đi từ trạng thái hợp lệ này sang trạng thái hợp lệ khác; các ràng buộc (khoá ngoại, unique, check) luôn được giữ.
- **Isolation (tính cô lập):** các transaction đồng thời không thấy công việc dở dang của nhau (ở mức độ do mức isolation quy định).
- **Durability (tính bền vững):** một khi đã commit, thay đổi tồn tại qua cả crash.

### Các vấn đề đồng thời

- **Dirty read:** đọc thay đổi chưa commit của transaction khác, thứ có thể bị rollback.
- **Non-repeatable read:** đọc cùng một dòng hai lần trong một transaction và nhận giá trị khác nhau, vì ai đó đã commit ở giữa.
- **Phantom read:** chạy lại một truy vấn và nhận thêm dòng mới mà ai đó vừa chèn.

### Các mức isolation (SQL Server)

| Mức | Ngăn được |
|---|---|
| Read Uncommitted | không gì cả |
| Read Committed (mặc định) | dirty read |
| Repeatable Read | + non-repeatable read |
| Serializable | + phantom |
| Snapshot | các lần đọc thấy một bản chụp nhất quán, dùng row version |

Mức isolation cao hơn nghĩa là ít bất thường hơn nhưng nhiều khoá, chờ đợi và deadlock hơn. Read Committed là mặc định thông thường.

### Mất cập nhật (lost update)

Hai người dùng cùng đọc tồn kho = 1, cùng trừ 1 và lưu: tồn kho sai và hai đơn hàng được chấp nhận. Cách sửa:

- Làm trong một câu lệnh nguyên tử: `UPDATE Products SET Stock = Stock - 1 WHERE Id = @id AND Stock > 0;` và kiểm tra số dòng bị ảnh hưởng.
- **Optimistic concurrency:** một cột version (`rowversion`); lệnh update thất bại nếu ai đó đã thay đổi dòng từ lúc bạn đọc. EF Core hỗ trợ điều này bằng concurrency token.

### Trong EF Core

`SaveChanges()` tự động bọc mọi thay đổi đang chờ trong một transaction. Với nhiều lần gọi `SaveChanges` phải cùng thành công, hãy dùng `await using var tx = await db.Database.BeginTransactionAsync();` và `await tx.CommitAsync();`.

# Common mistakes

- Thực hiện các update liên quan mà không có transaction.
- Giữ transaction mở trong khi gọi dịch vụ bên ngoài hoặc chờ input người dùng, khiến khoá bị giữ lâu.
- Đọc một giá trị, quyết định bằng C#, rồi ghi lại mà không có bảo vệ concurrency.
- Dùng Serializable ở mọi nơi "cho chắc" rồi gặp deadlock.

# In practice

Phần lớn thời gian, transaction ngầm của EF Core cho mỗi `SaveChanges` là đủ. Kỹ năng thật là nhận ra logic đọc-rồi-ghi, như tồn kho, chỗ ngồi, số dư hay lượt dùng coupon, và bảo vệ nó bằng update nguyên tử hoặc optimistic concurrency.

# Question: tx-acid
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Transaction trong database là gì, và ACID là viết tắt của gì?

## Answer
Transaction là một nhóm thao tác database được coi là một đơn vị: hoặc tất cả được commit, hoặc nếu có gì thất bại, tất cả bị rollback. Chuyển tiền là ví dụ kinh điển, khi trừ và cộng tiền phải cùng xảy ra hoặc không cái nào xảy ra. ACID mô tả các đảm bảo. Atomicity nghĩa là tất cả hoặc không gì cả. Consistency nghĩa là database luôn chuyển giữa các trạng thái hợp lệ, với các ràng buộc được giữ. Isolation nghĩa là các transaction đồng thời không can thiệp vào công việc đang dở của nhau, ở mức độ do mức isolation quy định. Durability nghĩa là thay đổi đã commit tồn tại qua cả crash.

## Key points
- Nhóm thao tác như một đơn vị
- Commit hoặc rollback
- Giải thích đủ bốn tính chất ACID
- Một ví dụ cụ thể

## Why it matters
Kiến thức database nền tảng được hỏi trong hầu hết phỏng vấn backend.

# Question: tx-stock
intent: Scenario
format: OpenEnded
difficulty: 3
parent: tx-acid

## Prompt
Đoạn code này thỉnh thoảng bán món hàng cuối cùng hai lần khi hai khách hàng thanh toán cùng một lúc. Vì sao, và bạn sẽ sửa thế nào?

```csharp
var product = await db.Products.FindAsync(id);
if (product.Stock > 0)
{
    product.Stock -= 1;
    db.Orders.Add(new Order { ProductId = id });
    await db.SaveChangesAsync();
}
```

## Answer
Đây là race kiểu mất cập nhật. Cả hai request đọc tồn kho = 1 trước khi bên nào lưu, cả hai qua phép kiểm tra, cả hai đặt tồn kho về 0 và cả hai tạo đơn. Transaction bao quanh `SaveChanges` không giúp được, vì việc đọc đã xảy ra trước đó, bên ngoài nó, và Read Committed không ngăn được điều này. Cách sửa: biến việc kiểm tra và trừ thành một câu lệnh nguyên tử, ví dụ `ExecuteUpdateAsync` với `Where(p => p.Id == id && p.Stock > 0)` đặt `Stock = Stock - 1`, và chỉ tạo đơn nếu có một dòng bị ảnh hưởng. Hoặc thêm concurrency token như cột `rowversion`, để lần `SaveChanges` thứ hai throw `DbUpdateConcurrencyException`, bạn catch và xử lý bằng cách tải lại hoặc báo khách hàng món hàng đã hết. Một ràng buộc check `Stock >= 0` trong database là lưới an toàn cuối cùng.

## Key points
- Cả hai request đọc trước khi bên nào ghi
- Transaction bao quanh SaveChanges là không đủ
- Update có điều kiện nguyên tử và kiểm tra số dòng bị ảnh hưởng
- Hoặc optimistic concurrency với rowversion
- Ràng buộc check làm lưới an toàn

## Why it matters
Một lỗi đồng thời thực tế phân biệt hiểu thật với thuộc định nghĩa.
