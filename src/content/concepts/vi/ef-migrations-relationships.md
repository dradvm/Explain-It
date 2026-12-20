---
summary: EF Core ánh xạ quan hệ qua navigation property và khoá ngoại, cấu hình theo quy ước hoặc bằng Fluent API. Migration biến thay đổi của model thành thay đổi schema có phiên bản, cần được review và áp dụng cẩn thận, nhất là ở production.
---

# Lesson

### Quan hệ trong model

```csharp
public class Customer
{
    public int Id { get; set; }
    public string Email { get; set; } = "";
    public List<Order> Orders { get; set; } = new();          // một-nhiều: navigation dạng tập hợp
}

public class Order
{
    public int Id { get; set; }
    public int CustomerId { get; set; }                       // khoá ngoại (nhận ra theo quy ước)
    public Customer Customer { get; set; } = null!;           // navigation dạng tham chiếu
    public List<OrderLine> Lines { get; set; } = new();
}

public class Product
{
    public int Id { get; set; }
    public List<Tag> Tags { get; set; } = new();               // nhiều-nhiều: EF tự tạo bảng nối
}
```

Theo quy ước, `CustomerId` cùng navigation `Customer` là một khoá ngoại. Khi quy ước không đủ, dùng **Fluent API** trong `OnModelCreating`:

```csharp
protected override void OnModelCreating(ModelBuilder b)
{
    b.Entity<Customer>().HasIndex(c => c.Email).IsUnique();
    b.Entity<Order>()
        .HasOne(o => o.Customer).WithMany(c => c.Orders)
        .HasForeignKey(o => o.CustomerId)
        .OnDelete(DeleteBehavior.Restrict);                   // không xoá dây chuyền các đơn hàng
    b.Entity<OrderLine>().Property(l => l.UnitPrice).HasPrecision(18, 2);
}
```

Nếu liên kết nhiều-nhiều cần dữ liệu riêng (điểm số, số lượng, ngày tháng), hãy mô hình hoá entity nối một cách tường minh, như `Enrollment` hay `OrderLine`.

### Migration

```bash
dotnet ef migrations add AddCustomerEmailIndex   # so sánh model với snapshot gần nhất
dotnet ef database update                        # áp dụng các migration còn chờ
dotnet ef migrations script --idempotent         # script SQL cho production
```

Mỗi migration có method `Up` và `Down` và được commit vào source control, nên lịch sử schema được quản lý phiên bản như code.

### Migration an toàn

- **Đọc migration được sinh ra.** Đổi tên một property có thể bị sinh thành *xoá cột + thêm cột*, làm mất dữ liệu; hãy sửa thành đổi tên.
- Thêm cột không nullable vào bảng đã có dữ liệu cần giá trị mặc định.
- Ở production, nên dùng script SQL đã được review hoặc một bước trong quy trình deploy, thay vì gọi `Database.Migrate()` khi ứng dụng khởi động, vì nhiều instance khởi động cùng lúc sẽ tranh nhau và nó chạy với quyền cao.
- Giữ tương thích ngược khi phiên bản cũ và mới chạy song song: thêm cột trước, deploy, rồi mới xoá cột cũ sau.

### Xoá dây chuyền (cascade delete)

Mặc định, quan hệ bắt buộc sẽ xoá dây chuyền: xoá một khách hàng sẽ xoá luôn đơn hàng của họ. Với dữ liệu nghiệp vụ như đơn hàng và hoá đơn, điều đó thường sai; hãy dùng `Restrict` hoặc xoá mềm (`IsDeleted`).

# Common mistakes

- Áp dụng migration mà không đọc, mất dữ liệu khi đổi tên.
- Sửa một migration đã được áp dụng ở nơi khác; hãy thêm migration mới.
- Dựa vào cascade delete cho bản ghi quan trọng.
- Gọi `Database.Migrate()` khi khởi động trong ứng dụng production nhiều instance.
- Quên đặt precision cho kiểu decimal dùng cho tiền.

# In practice

Phần lớn team tạo migration trong nhánh tính năng, review chúng trong pull request như code, và áp dụng qua pipeline deploy. Xung đột merge trong file model snapshot rất hay gặp; hãy giải quyết bằng cách sinh lại migration dựa trên migration mới nhất.

# Question: efm-rename
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Bạn đổi tên `Customer.Phone` thành `Customer.PhoneNumber` và chạy `dotnet ef migrations add`. Migration chứa `DropColumn("Phone")` và `AddColumn("PhoneNumber")`. Rủi ro là gì và bạn làm gì?

## Answer
Áp dụng nó sẽ xoá cột hiện có và tạo một cột mới rỗng, mất vĩnh viễn số điện thoại của mọi khách hàng. EF Core không nhận ra đây là thao tác đổi tên. Tôi sẽ sửa migration để dùng `migrationBuilder.RenameColumn(name: "Phone", table: "Customers", newName: "PhoneNumber")` trong `Up`, và làm ngược lại trong `Down`, rồi kiểm tra SQL sinh ra bằng `dotnet ef migrations script`. Nói chung, migration nào cũng phải được đọc trước khi áp dụng, và được thử trên bản sao dữ liệu thật trước khi lên production.

## Key points
- Xoá rồi thêm cột làm mất dữ liệu
- EF không suy ra được thao tác đổi tên một cách đáng tin cậy
- Sửa thành RenameColumn trong Up và Down
- Luôn review migration và SQL

## Why it matters
Một lỗi mất dữ liệu thật mà người review luôn để ý.

# Question: efm-cascade
intent: Design
format: SingleChoice
difficulty: 2

## Prompt
Một admin xoá tài khoản khách hàng, và mọi đơn hàng cùng hoá đơn cũ của khách đó biến mất. Nguyên nhân nhiều khả năng nhất là gì?

## Choices
- [ ] Lazy loading đã xoá các dòng liên quan :: Lazy loading chỉ đọc dữ liệu.
- [x] Quan hệ bắt buộc Customer → Order dùng cascade delete, mặc định của EF Core với quan hệ bắt buộc :: Cấu hình `OnDelete(DeleteBehavior.Restrict)` hoặc dùng xoá mềm cho bản ghi nghiệp vụ.
- [ ] `SaveChanges` xoá mọi entity đang được theo dõi :: Nó chỉ áp dụng các thay đổi bạn đã tạo.

## Answer
Quan hệ bắt buộc mặc định xoá dây chuyền, nên xoá khách hàng sẽ xoá các đơn hàng phụ thuộc. Với bản ghi cần giữ lại cho kế toán, dùng `Restrict` (và xử lý lỗi) hoặc xoá mềm.

## Key points
- Cascade delete là mặc định với quan hệ bắt buộc
- Restrict hoặc xoá mềm cho dữ liệu quan trọng

## Why it matters
Một quyết định về schema có hậu quả nghiệp vụ nghiêm trọng.
