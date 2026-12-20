---
summary: EF Core ánh xạ class C# thành bảng database và dịch LINQ thành SQL. Fresher cần hiểu DbContext và change tracking, khi nào truy vấn thực sự chạy, eager loading và lazy loading, và vấn đề N+1.
---

# Lesson

**Entity Framework Core** là một ORM (object-relational mapper): bạn làm việc với object C# và LINQ, còn nó sinh ra SQL.

```csharp
public class ShopDbContext(DbContextOptions<ShopDbContext> options) : DbContext(options)
{
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<Customer> Customers => Set<Customer>();
}
```

**Migration** biến thay đổi của model thành thay đổi schema: `dotnet ef migrations add AddOrderStatus`, rồi `dotnet ef database update`.

### Khi nào truy vấn chạy?

Một `IQueryable` xây dựng câu SQL nhưng chưa chạy cho đến khi bạn **duyệt (enumerate)**: `ToListAsync`, `FirstOrDefaultAsync`, `CountAsync`, `foreach`.

```csharp
var query = db.Orders.Where(o => o.Total > 1_000_000);   // chưa có SQL
var list = await query.OrderBy(o => o.CreatedAt).ToListAsync(); // một câu SQL có WHERE và ORDER BY
```

Gọi `ToList()` quá sớm sẽ tải mọi dòng vào bộ nhớ rồi lọc bằng C#.

### Change tracking

Entity được tải qua context sẽ được **theo dõi (tracked)**. Thay đổi một property rồi gọi `SaveChangesAsync()`; EF Core sinh ra `UPDATE` cho các cột đã thay đổi, tất cả trong một transaction. Với truy vấn chỉ đọc, `AsNoTracking()` nhanh hơn và tốn ít bộ nhớ hơn.

### Tải dữ liệu liên quan

```csharp
// Eager loading: một truy vấn có JOIN
var orders = await db.Orders.Include(o => o.Customer).ToListAsync();

// Projection: chỉ chọn những gì cần (thường là tốt nhất)
var rows = await db.Orders
    .Select(o => new { o.Id, o.Total, CustomerName = o.Customer.Name })
    .ToListAsync();
```

**Lazy loading** (tuỳ chọn, cần package proxy) tải navigation property ở lần đầu bạn truy cập nó, điều có thể âm thầm gây ra...

### Vấn đề N+1

```csharp
var orders = await db.Orders.ToListAsync();          // 1 truy vấn
foreach (var o in orders)
    Console.WriteLine(o.Customer.Name);              // lazy loading: 1 truy vấn cho mỗi đơn hàng
```

100 đơn hàng nghĩa là 101 truy vấn. Sửa bằng `Include` hoặc projection.

### First, Single, Find

- `FirstOrDefaultAsync`: phần tử khớp đầu tiên hoặc null.
- `SingleOrDefaultAsync`: phần tử khớp duy nhất hoặc null; ném lỗi nếu có nhiều hơn một. Dùng khi trùng lặp là một lỗi.
- `FindAsync(id)`: tìm theo khoá chính, kiểm tra các entity đang được theo dõi trước.

# Common mistakes

- `ToList()` trước `Where`, tải cả bảng.
- Truy vấn N+1 do lazy loading hoặc truy vấn trong vòng lặp.
- Theo dõi các tập kết quả lớn chỉ dùng để đọc.
- Trả entity trực tiếp từ API.
- Dùng chung một `DbContext` giữa nhiều thread.

# In practice

Hãy log câu SQL được sinh ra khi phát triển (`LogTo` hoặc cấu hình logging) và đọc nó. Phần lớn vấn đề hiệu năng EF Core lộ rõ ở đó: quá nhiều truy vấn, thiếu bộ lọc, hoặc chọn nhiều cột hơn mức cần thiết.

# Question: ef-n1
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Một trang liệt kê 200 đơn hàng kèm tên khách hàng chạy chậm, và log SQL cho thấy 201 truy vấn. Chuyện gì đang xảy ra và bạn sửa thế nào?

## Answer
Đây là vấn đề truy vấn N+1. Một truy vấn tải 200 đơn hàng, rồi việc truy cập `order.Customer.Name` cho mỗi đơn hàng kích hoạt một truy vấn riêng cho từng đơn, qua lazy loading hoặc một lần tìm kiếm trong vòng lặp, tạo ra 201 lượt gọi database. Cách sửa là tải dữ liệu liên quan ngay trong truy vấn ban đầu: eager load bằng `Include(o => o.Customer)`, dùng join, hoặc tốt hơn, chỉ chọn những cột cần bằng `Select(o => new { o.Id, o.Total, CustomerName = o.Customer.Name })`, tạo ra một truy vấn chỉ trả về các trường đó. Thêm `AsNoTracking()` giúp ích thêm với dữ liệu chỉ đọc.

## Key points
- Gọi tên vấn đề N+1
- Mỗi đơn hàng một truy vấn do lazy loading hoặc vòng lặp
- Sửa bằng Include hoặc projection
- Nhắc tới AsNoTracking hoặc kiểm tra SQL

## Why it matters
Vấn đề hiệu năng EF Core phổ biến nhất.

# Question: ef-tolist
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
`var big = db.Orders.ToList().Where(o => o.Total > 1_000_000).ToList();` có vấn đề gì?

## Choices
- [ ] Không có gì; EF Core dù sao cũng chuyển bộ lọc vào SQL :: Một khi `ToList()` đã chạy, phần còn lại là LINQ to Objects trong bộ nhớ.
- [x] `ToList()` đầu tiên tải mọi đơn hàng vào bộ nhớ, rồi lọc bằng C# :: Mệnh đề `WHERE` không bao giờ tới được database.
- [ ] Không thể dùng `Where` sau `ToList()` :: Có thể, chỉ là nó chạy trong bộ nhớ.

## Answer
`ToList()` đầu tiên thực thi truy vấn và tải cả bảng `Orders`; `Where` sau đó chạy trong bộ nhớ. Hãy đặt `Where` trước khi materialize, `db.Orders.Where(...).ToListAsync()`, để bộ lọc trở thành mệnh đề `WHERE` trong SQL.

## Key points
- ToList thực thi truy vấn
- Lọc trước khi materialize

## Why it matters
Một lỗi rất phổ biến với ảnh hưởng hiệu năng lớn.

# Question: ef-single
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
`FirstOrDefault`, `SingleOrDefault` và `Find` trong EF Core khác nhau thế nào?

## Answer
`FirstOrDefault` trả về entity khớp đầu tiên hoặc null, và không quan tâm có nhiều hơn một dòng khớp hay không, nên nên kết hợp với `OrderBy` khi thứ tự quan trọng. `SingleOrDefault` trả về entity khớp duy nhất hoặc null, và ném lỗi nếu có nhiều hơn một dòng khớp, nên hữu ích khi trùng lặp là dấu hiệu lỗi, như tìm người dùng theo email duy nhất. `Find` tìm theo khoá chính và kiểm tra trước các entity mà context đang theo dõi, nên có thể không cần gọi database chút nào.

## Key points
- FirstOrDefault: phần tử khớp đầu tiên hoặc null
- SingleOrDefault: ném lỗi khi có nhiều phần tử khớp
- Find: theo khoá chính, kiểm tra entity đang theo dõi trước

## Why it matters
Một câu hỏi nhanh phổ biến kiểm tra sự chú ý đến chi tiết.
