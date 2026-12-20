---
summary: GROUP BY gộp các dòng thành một dòng cho mỗi nhóm để bạn đếm, tính tổng hay trung bình. WHERE lọc dòng trước khi nhóm; HAVING lọc nhóm sau khi tổng hợp.
---

# Lesson

Với bảng `Orders(Id, CustomerId, Total, CreatedAt)`, câu hỏi "mỗi khách hàng đã chi bao nhiêu?" cần **nhóm**:

```sql
SELECT CustomerId,
       COUNT(*)   AS OrderCount,
       SUM(Total) AS TotalSpent,
       AVG(Total) AS AverageOrder
FROM Orders
GROUP BY CustomerId;
```

`GROUP BY` đưa các dòng có cùng `CustomerId` vào một nhóm, và **hàm tổng hợp (aggregate function)** (`COUNT`, `SUM`, `AVG`, `MIN`, `MAX`) tính một giá trị cho mỗi nhóm.

### Quy tắc của danh sách SELECT

Mọi cột trong `SELECT` phải hoặc nằm trong `GROUP BY`, hoặc nằm trong một hàm tổng hợp. `SELECT CustomerId, CreatedAt, SUM(Total) ... GROUP BY CustomerId` là lỗi: nên hiện giá trị `CreatedAt` nào trong rất nhiều giá trị của khách hàng đó?

### WHERE và HAVING

```sql
SELECT CustomerId, SUM(Total) AS TotalSpent
FROM Orders
WHERE CreatedAt >= '2026-01-01'      -- lọc dòng, trước khi nhóm
GROUP BY CustomerId
HAVING SUM(Total) > 5000000          -- lọc nhóm, sau khi tổng hợp
ORDER BY TotalSpent DESC;
```

- `WHERE` chạy **trước** khi nhóm và không dùng được hàm tổng hợp.
- `HAVING` chạy **sau** khi nhóm và lọc theo kết quả tổng hợp.

Hãy lọc càng nhiều càng tốt ở `WHERE`: ít dòng phải nhóm hơn nghĩa là ít việc hơn.

### Thứ tự logic của một truy vấn

`FROM` → `JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` → `ORDER BY` → `TOP/OFFSET`. Điều này giải thích vì sao alias định nghĩa trong `SELECT` không dùng được trong `WHERE`, nhưng dùng được trong `ORDER BY`.

### Các biến thể của COUNT

- `COUNT(*)` đếm số dòng.
- `COUNT(column)` đếm các giá trị khác NULL trong cột đó.
- `COUNT(DISTINCT column)` đếm các giá trị khác NULL không trùng lặp.

### Kết hợp với join

Nhóm sau một `LEFT JOIN` cho phép bao gồm cả khách hàng không có đơn nào, bằng cách đếm `COUNT(o.Id)` (bằng 0 với họ) thay vì `COUNT(*)` (sẽ bằng 1).

# Common mistakes

- Dùng hàm tổng hợp trong `WHERE` thay vì `HAVING`.
- Chọn những cột không được nhóm cũng không được tổng hợp.
- Dùng `COUNT(*)` sau `LEFT JOIN` và đếm khách hàng không có đơn thành 1.
- Lọc cột thường trong `HAVING` khi `WHERE` làm được sớm hơn và rẻ hơn.

# In practice

Báo cáo và dashboard được xây trên việc nhóm: doanh số theo tháng, khách hàng hàng đầu, số lỗi theo endpoint. Trong EF Core, `GroupBy` của LINQ cùng `Sum`/`Count` được dịch thành cùng câu SQL đó.

# Question: gbh-where-having
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa `WHERE` và `HAVING` là gì?

## Answer
`WHERE` lọc từng dòng trước khi chúng được nhóm, nên không dùng được hàm tổng hợp. `HAVING` lọc các nhóm sau khi `GROUP BY` và các hàm tổng hợp đã được tính, nên được dùng cho điều kiện như `HAVING SUM(Total) > 5000000` hay `HAVING COUNT(*) >= 3`. Trong truy vấn có cả hai, các dòng được lọc bởi `WHERE`, rồi được nhóm, rồi các nhóm được lọc bởi `HAVING`. Điều kiện trên cột thường nên nằm ở `WHERE`, vì loại bỏ dòng sớm nghĩa là ít dữ liệu phải nhóm hơn.

## Key points
- WHERE lọc dòng trước khi nhóm
- HAVING lọc nhóm sau khi tổng hợp
- Hàm tổng hợp chỉ được dùng trong HAVING
- Ưu tiên WHERE cho điều kiện ở mức dòng

## Why it matters
Một trong những câu hỏi SQL được hỏi nhiều nhất.

# Question: gbh-write
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Dùng `Customers(Id, Name)` và `Orders(Id, CustomerId, Total, CreatedAt)`, viết truy vấn liệt kê tên mỗi khách hàng và số đơn trong năm 2026, bao gồm cả khách hàng không có đơn nào, sắp xếp theo số đơn giảm dần.

## Answer
```sql
SELECT c.Name, COUNT(o.Id) AS OrderCount
FROM Customers c
LEFT JOIN Orders o
       ON o.CustomerId = c.Id
      AND o.CreatedAt >= '2026-01-01'
      AND o.CreatedAt <  '2027-01-01'
GROUP BY c.Id, c.Name
ORDER BY OrderCount DESC;
```

`LEFT JOIN` giữ lại khách hàng không có đơn. Điều kiện ngày đặt trong mệnh đề `ON`: đặt nó trong `WHERE` sẽ loại bỏ các dòng NULL và biến nó trở lại thành inner join. `COUNT(o.Id)` chỉ đếm các đơn khớp, nên khách hàng không có đơn được 0. Nhóm theo cả `c.Id` lẫn `c.Name` giữ hai khách hàng trùng tên ở hai nhóm riêng.

## Key points
- LEFT JOIN để giữ khách hàng không có đơn
- Điều kiện ngày trong ON, không phải WHERE
- COUNT(o.Id), không phải COUNT(*)
- Nhóm theo khoá, không chỉ theo tên

## Why it matters
Kết hợp join, nhóm và một cái bẫy kinh điển trong một truy vấn thực tế.
