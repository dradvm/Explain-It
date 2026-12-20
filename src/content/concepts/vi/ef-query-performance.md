---
summary: Truy vấn EF Core nhanh là truy vấn lọc và phân trang ngay trong database, chỉ lấy những cột cần, bỏ change tracking khi chỉ đọc, và tránh N+1. Phần lớn vấn đề đều thấy rõ trong câu SQL được sinh ra.
---

# Lesson

### 1. Để database làm việc

Xây toàn bộ truy vấn dưới dạng `IQueryable` và chỉ materialize ở cuối, để `Where`, `OrderBy`, `Skip` và `Take` trở thành SQL:

```csharp
var page = await db.Orders
    .Where(o => o.CustomerId == customerId)
    .OrderByDescending(o => o.CreatedAt)
    .Skip((pageNumber - 1) * pageSize)
    .Take(pageSize)
    .Select(o => new OrderSummaryDto(o.Id, o.CreatedAt, o.Total, o.Lines.Count))
    .AsNoTracking()
    .ToListAsync(ct);
```

### 2. Projection bằng `Select`

Projection chỉ lấy những cột cần, có thể lấy dữ liệu liên quan mà không cần `Include`, và kết quả không bị theo dõi. Nó thường nhanh hơn việc tải toàn bộ entity rồi map sau.

### 3. `AsNoTracking` khi chỉ đọc

Tracking lưu một bản chụp của mọi entity để phát hiện thay đổi. Với truy vấn chỉ đọc, đó là lãng phí bộ nhớ và CPU.

### 4. Phân trang

- **Offset paging** (`Skip`/`Take`) đơn giản, nhưng phải luôn có `OrderBy` ổn định, và càng về trang sâu càng chậm vì database vẫn phải duyệt qua các dòng bị bỏ qua.
- **Keyset (cursor) paging** tiếp tục từ giá trị cuối cùng đã thấy: `Where(o => o.CreatedAt < lastSeen).OrderByDescending(o => o.CreatedAt).Take(20)`. Nhanh ở mọi độ sâu, lý tưởng cho infinite scroll.
- Giới hạn `pageSize` phía server để client không thể yêu cầu một triệu dòng.

### 5. Cập nhật và xoá hàng loạt

```csharp
await db.Carts.Where(c => c.UpdatedAt < cutoff).ExecuteDeleteAsync();
await db.Products.Where(p => p.CategoryId == id).ExecuteUpdateAsync(s => s.SetProperty(p => p.IsActive, false));
```

Một câu SQL duy nhất thay vì tải hàng nghìn entity rồi lưu từng cái.

### 6. Cần để ý

- Truy vấn **N+1** do lazy loading hoặc truy vấn trong vòng lặp.
- **Cartesian explosion**: `Include` hai collection sẽ nhân số dòng; `AsSplitQuery()` tải chúng bằng các truy vấn riêng.
- **Client evaluation**: method EF không dịch được sẽ ném lỗi, hoặc bạn `ToList()` quá sớm rồi lọc trong bộ nhớ.
- **Thiếu index** trên các cột dùng trong `Where`, `OrderBy` và join.

### Đo đạc

Log câu SQL (`optionsBuilder.LogTo(Console.WriteLine)` khi phát triển), xem execution plan của truy vấn chậm, và kiểm tra một trang tạo ra bao nhiêu truy vấn.

# Common mistakes

- `ToList()` trước khi lọc.
- Tải nguyên entity chỉ để hiển thị ba trường.
- Phân trang không có `OrderBy`, khiến các trang không nhất quán.
- Không giới hạn kích thước trang.
- Tải entity trong vòng lặp để cập nhật hoặc xoá.

# In practice

Với một trang chậm điển hình, cách sửa là một trong các việc: thêm projection, thêm `AsNoTracking`, bỏ N+1, thêm index, hoặc phân trang dữ liệu. Người phỏng vấn hay đưa một truy vấn LINQ và hỏi nó sinh ra SQL gì, làm sao cho nhanh hơn.

# Question: efq-optimize
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Endpoint này chạy chậm trên bảng có 500.000 đơn hàng. Hãy chỉ ra vấn đề và viết lại.

```csharp
var orders = await db.Orders.Include(o => o.Customer).Include(o => o.Lines).ToListAsync();
return orders.Where(o => o.Status == "Paid")
             .OrderByDescending(o => o.CreatedAt)
             .Take(20)
             .Select(o => new { o.Id, o.Total, Customer = o.Customer.Name });
```

## Answer
`ToListAsync` chạy trước, nên nó tải cả 500.000 đơn hàng kèm khách hàng và mọi dòng đơn hàng vào bộ nhớ, có tracking, rồi mới lọc, sắp xếp và lấy 20 bằng C#. Nó còn tải các dòng đơn hàng không hề dùng tới. Cách sửa là xây toàn bộ truy vấn trước khi materialize, và chỉ lấy những cột cần:

```csharp
return await db.Orders
    .Where(o => o.Status == "Paid")
    .OrderByDescending(o => o.CreatedAt)
    .Take(20)
    .Select(o => new { o.Id, o.Total, Customer = o.Customer.Name })
    .ToListAsync();
```

Giờ SQL thực hiện lọc, sắp xếp và `TOP 20`, chỉ join lấy tên khách hàng, và kết quả không bị tracking nhờ projection. Một index trên `(Status, CreatedAt)` sẽ làm nó nhanh, và nếu phân trang tôi sẽ thêm thứ tự ổn định và giới hạn kích thước trang.

## Key points
- Materialize sớm làm tải cả bảng
- Include các dòng đơn hàng không dùng tới
- Lọc, sắp xếp và Take trong truy vấn trước ToList
- Chỉ lấy những cột cần
- Index hỗ trợ

## Why it matters
Vấn đề hiệu năng EF Core thực tế phổ biến nhất.

# Question: efq-keyset
intent: Comparison
format: SingleChoice
difficulty: 3
parent: efq-optimize

## Prompt
Một feed infinite scroll dùng `Skip(page * 20).Take(20)` và trở nên chậm ở trang 5.000. Cách nào mở rộng tốt hơn?

## Choices
- [ ] Tăng kích thước trang lên 1.000 :: Ít request hơn nhưng mỗi request nặng hơn, và offset sâu vẫn chậm.
- [x] Keyset paging: `Where(x => x.CreatedAt < lastSeenCreatedAt).OrderByDescending(x => x.CreatedAt).Take(20)` kèm index :: Database nhảy thẳng tới vị trí thay vì duyệt qua các dòng bị bỏ qua.
- [ ] Tải hết một lần rồi phân trang trong bộ nhớ :: Bộ nhớ dùng không giới hạn.

## Answer
Keyset (cursor) paging tiếp tục từ phần tử cuối cùng đã thấy, nên với index, database nhảy thẳng tới đó, chi phí không đổi ở mọi độ sâu. Offset paging phải quét qua từng dòng bị bỏ qua. Hãy dùng thêm một trường phân định duy nhất như `Id` cùng với timestamp.

## Key points
- Chi phí offset tăng theo độ sâu
- Keyset tìm từ giá trị cuối cùng nhờ index

## Why it matters
Một đánh đổi thực tế khi phân trang.
