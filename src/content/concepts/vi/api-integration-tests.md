---
summary: WebApplicationFactory khởi động ứng dụng ASP.NET Core thật của bạn trong bộ nhớ, để test gửi request HTTP đi qua routing, middleware, validation, xác thực và database. Integration test bắt được các lỗi kết nối giữa các thành phần mà unit test dùng mock không thấy.
---

# Lesson

Unit test dùng mock kiểm tra logic của service, nhưng không thể cho bạn biết route bị sai, thiếu attribute validation, quên `[Authorize]`, hay truy vấn EF lỗi khi chạy trên database thật. **Integration test** chạy qua toàn bộ hệ thống.

### WebApplicationFactory

`Microsoft.AspNetCore.Mvc.Testing` chạy ứng dụng trong bộ nhớ với một test server, không cần mạng hay cổng thật:

```csharp
public class ProductsApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Create_then_get_returns_the_product()
    {
        var create = await _client.PostAsJsonAsync("/api/products", new { name = "Áo thun", price = 150000 });
        Assert.Equal(HttpStatusCode.Created, create.StatusCode);

        var get = await _client.GetAsync(create.Headers.Location);
        var product = await get.Content.ReadFromJsonAsync<ProductDto>();
        Assert.Equal("Áo thun", product!.Name);
    }

    [Fact]
    public async Task Create_with_negative_price_returns_400()
    {
        var res = await _client.PostAsJsonAsync("/api/products", new { name = "X", price = -1 });
        Assert.Equal(HttpStatusCode.BadRequest, res.StatusCode);
    }
}
```

(Project test phải thấy được `Program`, ví dụ bằng `public partial class Program { }`.)

### Thay thế các phụ thuộc

```csharp
public class ApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");
        builder.ConfigureServices(services =>
        {
            services.RemoveAll<DbContextOptions<ShopDbContext>>();
            services.AddDbContext<ShopDbContext>(o => o.UseSqlServer(TestDatabase.ConnectionString));
            services.AddSingleton<IEmailSender, FakeEmailSender>();   // không gửi email thật
        });
    }
}
```

### Dùng database nào?

- **Engine thật chạy trong container** (Testcontainers với SQL Server hoặc PostgreSQL): sát thực tế nhất, bắt được lỗi dịch SQL và lỗi ràng buộc. Reset dữ liệu giữa các test (Respawn, transaction, hoặc database mới).
- **SQLite in-memory**: nhanh, nhưng ở vài chỗ hành xử khác SQL Server.
- **EF Core InMemory provider**: không phải database quan hệ (không có ràng buộc, không có transaction, truy vấn hành xử khác); tránh dùng cho integration test.

### Test xác thực

Đăng ký một authentication handler dành cho test, cho phép đăng nhập request với người dùng và role tuỳ chọn, rồi kiểm tra 401 khi không có thông tin đăng nhập, 403 khi sai role, và người dùng A không đọc được dữ liệu của người dùng B.

### Giữ cho test có giá trị

Test các luồng quan trọng qua API: thành công, lỗi validation, phân quyền và trường hợp không tìm thấy. Giữ các test độc lập để chạy theo thứ tự nào cũng được.

# Common mistakes

- Chỉ có unit test dùng mock, nên không gì kiểm tra routing, middleware hay truy vấn thật.
- Dùng EF InMemory provider và tin vào kết quả.
- Các test dùng chung dữ liệu và thất bại tuỳ theo thứ tự chạy.
- Gọi dịch vụ bên ngoài thật (email, thanh toán) từ test.
- Không bao giờ test trường hợp 401/403 và truy cập chéo giữa người dùng.

# In practice

Một bộ integration test nhỏ cho mỗi tính năng mang lại rất nhiều tự tin khi refactor và nâng cấp. Khi phỏng vấn, mô tả cách bạn test API, kể cả việc dùng database thật trong container, sẽ giúp một fresher nổi bật.

# Question: ait-why
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
`OrderService` của bạn có unit test tốt với repository được mock. Integration test với `WebApplicationFactory` sẽ bắt được những loại lỗi nào mà unit test này bỏ sót?

## Answer
Unit test dùng mock chỉ kiểm tra logic của service một cách tách biệt. Integration test gửi request HTTP thật qua ứng dụng thật, nên bắt được route hoặc HTTP method sai, vấn đề model binding như đọc sai nguồn, thiếu attribute validation hoặc trả 400 không đúng, thiếu `[Authorize]` hoặc sai policy, mã trạng thái sai, lỗi đăng ký DI hoặc sai vòng đời, vấn đề thứ tự middleware, khác biệt khi serialize JSON, và các truy vấn EF Core không dịch được hoặc vi phạm ràng buộc khi chạy trên database thật. Chúng còn xác nhận các phần thực sự hoạt động cùng nhau, điều mà mock chỉ giả định.

## Key points
- Lỗi routing và HTTP method
- Binding, validation và mã trạng thái
- Cấu hình xác thực và phân quyền
- Đăng ký DI và thứ tự middleware
- Truy vấn và ràng buộc trên database thật

## Why it matters
Cho thấy bạn hiểu mỗi loại test dùng để làm gì.

# Question: ait-inmemory
intent: Scenario
format: SingleChoice
difficulty: 3
parent: ait-why

## Prompt
Mọi integration test đều pass khi dùng EF Core InMemory provider, nhưng ở production việc insert email trùng bị sập với lỗi unique constraint mà test chưa từng bắt được. Vì sao?

## Choices
- [ ] Các test không chạy song song :: Việc chạy song song không liên quan đến việc áp dụng ràng buộc.
- [x] InMemory provider không phải database quan hệ và không áp dụng unique index hay các ràng buộc khác :: Hãy dùng engine database thật (ví dụ trong container) hoặc SQLite để có hành vi quan hệ.
- [ ] Unique index chỉ hoạt động ở environment Production :: Index là một phần của schema database, không phụ thuộc environment.

## Answer
InMemory provider của EF Core bỏ qua các tính năng quan hệ như unique constraint, khoá ngoại và transaction, nên hành vi phụ thuộc vào chúng không bao giờ được test. Hãy chạy integration test trên cùng engine database với production, ví dụ dùng Testcontainers.

## Key points
- InMemory provider không phải database quan hệ
- Test trên engine thật

## Why it matters
Một cảm giác an toàn giả rất phổ biến trong các bộ test.
