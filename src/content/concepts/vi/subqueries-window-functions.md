---
summary: Subquery là truy vấn nằm trong truy vấn khác, còn CTE đặt tên cho nó để truy vấn dài vẫn dễ đọc. Window function tính toán trên các dòng liên quan mà không gộp chúng lại, giúp việc lấy top-N theo nhóm và tổng luỹ kế trở nên đơn giản.
---

# Lesson

Các ví dụ dùng `Orders(Id, CustomerId, Total, CreatedAt)` và `Customers(Id, Name)`.

### Subquery

Một truy vấn nằm trong truy vấn khác:

```sql
-- các đơn hàng trên mức trung bình
SELECT Id, Total
FROM Orders
WHERE Total > (SELECT AVG(Total) FROM Orders);
```

Subquery **tương quan** (correlated) dùng một cột của truy vấn bên ngoài. `EXISTS` là dạng hữu ích nhất, vì nó chỉ hỏi "có ít nhất một dòng không?":

```sql
-- khách hàng chưa từng đặt hàng
SELECT c.Id, c.Name
FROM Customers c
WHERE NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = c.Id);
```

Hãy cẩn thận với `NOT IN`: nếu subquery trả về dù chỉ một `NULL`, cả điều kiện sẽ không trả về dòng nào. `NOT EXISTS` không gặp vấn đề này.

### CTE: đặt tên cho từng bước

**Common table expression** bắt đầu bằng `WITH`:

```sql
WITH Spending AS (
    SELECT CustomerId, SUM(Total) AS TotalSpent
    FROM Orders
    GROUP BY CustomerId
)
SELECT c.Name, s.TotalSpent
FROM Spending s
JOIN Customers c ON c.Id = s.CustomerId
WHERE s.TotalSpent > 5000000;
```

Bạn đọc nó từ trên xuống, từng bước một. CTE chỉ tồn tại trong một câu lệnh đó, và chủ yếu để dễ đọc chứ không phải bộ nhớ đệm: database có thể chạy lại nó mỗi lần bạn nhắc đến.

### Window function

`GROUP BY` gộp nhiều dòng thành một. **Window function** giữ nguyên mọi dòng và thêm một phép tính trên các dòng liên quan:

```sql
SELECT Id, CustomerId, Total,
       SUM(Total) OVER (PARTITION BY CustomerId)                    AS CustomerTotal,
       SUM(Total) OVER (PARTITION BY CustomerId ORDER BY CreatedAt, Id
                        ROWS UNBOUNDED PRECEDING)                   AS RunningTotal
FROM Orders;
```

- `PARTITION BY` cho biết những dòng nào thuộc cùng nhóm, giống `GROUP BY` nhưng không gộp lại.
- `ORDER BY` bên trong `OVER` cho thứ tự trong nhóm đó.

### Xếp hạng

Với các tổng tiền 900, 700, 700, 500 theo thứ tự giảm dần:

| Hàm | Kết quả | Khi bằng nhau |
|---|---|---|
| `ROW_NUMBER()` | 1, 2, 3, 4 | Luôn khác nhau |
| `RANK()` | 1, 2, 2, 4 | Cùng số, rồi nhảy cóc |
| `DENSE_RANK()` | 1, 2, 2, 3 | Cùng số, không nhảy cóc |

### Bài kinh điển: đơn mới nhất của mỗi khách

```sql
WITH Ranked AS (
    SELECT *, ROW_NUMBER() OVER (PARTITION BY CustomerId
                                 ORDER BY CreatedAt DESC, Id DESC) AS rn
    FROM Orders
)
SELECT Id, CustomerId, Total, CreatedAt
FROM Ranked
WHERE rn = 1;
```

CTE ở đây là bắt buộc: window function chạy sau `WHERE`, nên bạn không thể viết thẳng `WHERE ROW_NUMBER() ... = 1`. Thêm `Id` vào thứ tự giúp kết quả luôn như nhau khi hai đơn có cùng ngày. Muốn lấy ba đơn đầu, dùng `rn <= 3`.

`LAG(Total)` và `LEAD(Total)` đọc dòng trước và dòng sau, hữu ích khi so sánh tháng này với tháng trước.

# Common mistakes

- Dùng `NOT IN` với cột có thể `NULL`.
- Đặt window function trong `WHERE`.
- Chọn `ROW_NUMBER` khi các dòng bằng nhau đều cần xuất hiện.
- Chọn các cột không được nhóm cũng không được tổng hợp, trong khi thứ cần dùng là window function.
- Nghĩ rằng CTE luôn làm truy vấn nhanh hơn.

# In practice

EF Core lo được đa số truy vấn hằng ngày. Báo cáo, xếp hạng và "mới nhất theo nhóm" thường rõ ràng hơn khi viết bằng SQL, và bạn có thể chạy từ EF Core bằng `FromSql` hoặc `SqlQuery`.

# Question: win-latest
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Viết truy vấn trả về đơn hàng gần nhất của mỗi khách, với đầy đủ các cột của đơn hàng.

## Answer
Tôi đánh số các đơn của từng khách từ mới đến cũ rồi giữ đơn đầu tiên: `WITH Ranked AS (SELECT *, ROW_NUMBER() OVER (PARTITION BY CustomerId ORDER BY CreatedAt DESC, Id DESC) AS rn FROM Orders) SELECT * FROM Ranked WHERE rn = 1;`. `PARTITION BY` bắt đầu đánh số lại cho mỗi khách. Tôi thêm `Id` vào thứ tự để hai đơn cùng thời điểm luôn cho cùng một kết quả. Tôi cần CTE vì window function không dùng được trong `WHERE`. Nếu chỉ `GROUP BY CustomerId` với `MAX(CreatedAt)` thì có được ngày nhưng không có các cột khác; tôi phải join ngược lại `Orders`, và các đơn trùng thời điểm có thể trả về hai dòng. Index trên `(CustomerId, CreatedAt)` sẽ giúp ích khi bảng lớn.

## Key points
- ROW_NUMBER chia theo khách, mới nhất trước
- Lọc rn = 1 ở bên ngoài, qua CTE hoặc subquery
- Cột sắp xếp thứ hai cho trường hợp trùng
- Vì sao chỉ GROUP BY là không đủ

## Why it matters
"Mới nhất theo nhóm" nằm trong số bài SQL phổ biến nhất khi phỏng vấn, và cũng hay gặp khi đi làm.

# Question: win-rank
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Các điểm số là 90, 80, 80, 70. `RANK() OVER (ORDER BY Score DESC)` trả về gì cho chúng, theo thứ tự đó?

## Choices
- [ ] 1, 2, 3, 4 :: Đó là `ROW_NUMBER`, hàm không bao giờ lặp số.
- [ ] 1, 2, 2, 3 :: Đó là `DENSE_RANK`, hàm không để khoảng trống.
- [x] 1, 2, 2, 4 :: Đúng. Hai điểm bằng nhau cùng hạng nhì, và hạng ba bị bỏ qua.

## Answer
`RANK` cho các giá trị bằng nhau cùng một số rồi nhảy cóc, như trong thi đấu thể thao: hai người hạng nhì thì người tiếp theo hạng tư. `DENSE_RANK` sẽ đi tiếp bằng số 3.

## Key points
- RANK lặp số và để khoảng trống
- DENSE_RANK lặp số, không có khoảng trống
- ROW_NUMBER luôn khác nhau

## Why it matters
Chọn nhầm hàm sẽ cho ra "top 3" sai khi có giá trị bằng nhau.

# Question: win-not-in
intent: Debugging
format: OpenEnded
difficulty: 3

## Prompt
Truy vấn này đáng lẽ liệt kê khách chưa có đơn hàng, nhưng nó không trả về dòng nào dù có những khách như vậy. Một số đơn có `CustomerId` là `NULL`. Sai ở đâu?

```sql
SELECT * FROM Customers
WHERE Id NOT IN (SELECT CustomerId FROM Orders);
```

## Answer
`NOT IN` nghĩa là "khác mọi giá trị trong danh sách". So sánh bất cứ thứ gì với `NULL` cho kết quả không xác định, không phải đúng. Vì vậy chỉ cần subquery trả về một `NULL`, điều kiện không bao giờ đúng với khách nào, và kết quả là rỗng. Tôi sẽ dùng `NOT EXISTS (SELECT 1 FROM Orders o WHERE o.CustomerId = Customers.Id)`, cách này chỉ kiểm tra có dòng khớp hay không. `LEFT JOIN` kèm `WHERE o.Id IS NULL` cũng được. Lọc `CustomerId IS NOT NULL` trong subquery cũng sửa được, nhưng lần sau rất dễ quên. Tôi cũng sẽ hỏi vì sao một đơn hàng lại không có khách: có lẽ cột đó nên là `NOT NULL`.

## Key points
- So sánh với NULL cho kết quả không xác định
- Một NULL khiến NOT IN không trả về gì
- Dùng NOT EXISTS hoặc LEFT JOIN
- Đặt câu hỏi về cột cho phép NULL

## Why it matters
Một bug âm thầm: không có lỗi nào, chỉ có kết quả sai.
