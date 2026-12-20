---
summary: Một phép join kết hợp các dòng từ hai bảng khi một điều kiện khớp. Loại join quyết định điều gì xảy ra với các dòng không có dòng khớp.
---

# Lesson

Dữ liệu trong database quan hệ được chia ra nhiều bảng để tránh trùng lặp: khách hàng ở một bảng, đơn hàng ở bảng khác, liên kết qua `CustomerId`. Một **join** ghép chúng lại cho một truy vấn.

Hãy hình dung các bảng sau:

```sql
-- Customers               -- Orders
-- Id | Name               -- Id | CustomerId | Total
--  1 | Lan                -- 10 |     1      | 200
--  2 | Minh               -- 11 |     1      |  50
--  3 | An                 -- 12 |     2      | 300
```

### INNER JOIN: chỉ các dòng khớp

```sql
SELECT c.Name, o.Total
FROM Customers c
INNER JOIN Orders o ON o.CustomerId = c.Id;
-- Lan 200, Lan 50, Minh 300  (An không có đơn, nên An bị thiếu)
```

### LEFT JOIN: mọi dòng từ bảng bên trái

```sql
SELECT c.Name, o.Total
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id;
-- Lan 200, Lan 50, Minh 300, An NULL
```

Các dòng từ bảng bên trái không có dòng khớp vẫn xuất hiện, với `NULL` cho các cột của bảng bên phải. Một cách dùng kinh điển là tìm các dòng **không** có dòng khớp:

```sql
SELECT c.Name
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.Id IS NULL;   -- khách hàng chưa từng đặt đơn: An
```

`RIGHT JOIN` là hình ảnh đối xứng, và `FULL OUTER JOIN` giữ các dòng không khớp từ cả hai phía.

### Join nhân bản dòng

Một khách hàng có ba đơn xuất hiện ba lần. Nếu sau đó bạn `SUM` một cột của khách hàng, bạn sẽ đếm nó ba lần. Hãy tổng hợp cẩn thận, và dùng `GROUP BY` khi bạn muốn mỗi khách hàng một dòng:

```sql
SELECT c.Name, COUNT(o.Id) AS OrderCount
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
GROUP BY c.Name;
-- Lan 2, Minh 1, An 0
```

Lưu ý là `COUNT(o.Id)`, không phải `COUNT(*)`: với An, `COUNT(*)` sẽ trả về 1, đếm cả dòng toàn NULL.

# Common mistakes

- Dùng `INNER JOIN` khi các dòng không có dòng khớp vẫn phải xuất hiện.
- Đặt điều kiện trên bảng bên phải trong `WHERE` sau một `LEFT JOIN`, âm thầm biến nó thành inner join.
- Dùng `COUNT(*)` với `LEFT JOIN` và đếm cả dòng NULL.
- Quên rằng join nhân bản dòng trước khi tổng hợp.

# In practice

Trong EF Core, navigation property và `Include` sinh ra các join này giúp bạn, nhưng bạn vẫn cần đọc SQL được sinh ra khi truy vấn chậm hoặc trả về trùng lặp. Join trên các cột không có index là nguyên nhân phổ biến khiến truy vấn chậm.

# Question: sql-inner-left
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa INNER JOIN và LEFT JOIN là gì? Cho một tình huống bạn cần LEFT JOIN.

## Answer
INNER JOIN chỉ trả về các dòng mà điều kiện join khớp ở cả hai bảng. LEFT JOIN trả về mọi dòng từ bảng bên trái, và với các dòng không có dòng khớp ở bảng bên phải, nó điền NULL vào các cột của bảng bên phải. Tôi cần LEFT JOIN khi các dòng không có dòng khớp vẫn phải xuất hiện, ví dụ một báo cáo mọi khách hàng kèm số đơn hàng, bao gồm cả khách hàng chưa từng đặt đơn, những người sẽ biến mất nếu dùng INNER JOIN. LEFT JOIN kèm `WHERE right.Id IS NULL` cũng là cách chuẩn để tìm các dòng không có dòng khớp.

## Key points
- INNER: chỉ các dòng khớp
- LEFT: mọi dòng bên trái, NULL khi không khớp
- Một ví dụ đúng cần LEFT JOIN
- Nhắc tới mẫu IS NULL hoặc đếm ra số 0

## Why it matters
Câu hỏi SQL phổ biến nhất trong phỏng vấn fresher.

# Question: sql-predict-count
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Dùng bảng Customers và Orders trong bài học (An không có đơn nào), truy vấn này trả về gì cho An?

```sql
SELECT c.Name, COUNT(*) AS OrderCount
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
GROUP BY c.Name;
```

## Choices
- [ ] `An | 0` :: Đó là kết quả của `COUNT(o.Id)`.
- [x] `An | 1` :: LEFT JOIN tạo một dòng cho An với các cột đơn hàng là NULL, và `COUNT(*)` đếm dòng đó.
- [ ] An không xuất hiện :: LEFT JOIN giữ mọi khách hàng.

## Answer
`An | 1`. LEFT JOIN giữ An thành một dòng với NULL cho các cột đơn hàng, và `COUNT(*)` đếm số dòng, kể cả dòng đó. `COUNT(o.Id)` chỉ đếm các giá trị khác NULL và sẽ trả về đúng 0.

## Key points
- LEFT JOIN giữ An với các giá trị NULL
- `COUNT(*)` đếm dòng; `COUNT(column)` bỏ qua NULL

## Why it matters
Một lỗi báo cáo tinh vi nhưng thực tế.

# Question: sql-where-left
intent: Debugging
format: OpenEnded
difficulty: 3
parent: sql-inner-left

## Prompt
Truy vấn này lẽ ra phải liệt kê mọi khách hàng kèm các đơn trong năm 2026, hiển thị cả khách hàng không có đơn năm 2026. Nhưng những khách hàng không có đơn năm 2026 bị thiếu. Vì sao?

```sql
SELECT c.Name, o.Total
FROM Customers c
LEFT JOIN Orders o ON o.CustomerId = c.Id
WHERE o.OrderDate >= '2026-01-01';
```

## Answer
Mệnh đề `WHERE` chạy sau phép join. Với khách hàng không có đơn khớp, `o.OrderDate` là NULL, và `NULL >= '2026-01-01'` không đúng, nên `WHERE` loại bỏ những dòng đó, biến LEFT JOIN thành INNER JOIN trên thực tế. Cách sửa là chuyển điều kiện vào chính phép join: `LEFT JOIN Orders o ON o.CustomerId = c.Id AND o.OrderDate >= '2026-01-01'`. Khi đó điều kiện ngày quyết định đơn nào khớp, và mọi khách hàng vẫn được giữ lại.

## Key points
- WHERE lọc sau phép join
- So sánh với NULL không đúng, nên các dòng không khớp bị loại bỏ
- Trên thực tế nó trở thành inner join
- Sửa: chuyển điều kiện vào mệnh đề ON

## Why it matters
Một trong những lỗi SQL phổ biến nhất trong code báo cáo thực tế.
