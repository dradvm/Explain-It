---
summary: DI container của ASP.NET Core tạo service theo kiểu transient (mới mỗi lần), scoped (một cho mỗi request) hoặc singleton (một cho cả ứng dụng). Một service không bao giờ được phụ thuộc vào service có vòng đời ngắn hơn.
---

# Lesson

Khi đăng ký một service, bạn chọn mỗi instance sống bao lâu:

```csharp
builder.Services.AddTransient<IPriceFormatter, PriceFormatter>();
builder.Services.AddScoped<IOrderService, OrderService>();
builder.Services.AddSingleton<IClock, SystemClock>();
builder.Services.AddDbContext<ShopDbContext>(o => o.UseSqlServer(cs)); // mặc định là scoped
```

| Vòng đời | Instance | Phù hợp cho |
|---|---|---|
| **Transient** | Một instance mới mỗi lần được inject | Helper nhẹ, không có state |
| **Scoped** | Một cho mỗi HTTP request, dùng chung trong request đó | `DbContext`, service dùng nó, state theo request |
| **Singleton** | Một cho cả ứng dụng | Cấu hình, bộ đệm, `IClock`, service dùng chung thread-safe |

Trong một request, mọi class inject `ShopDbContext` scoped đều nhận cùng một instance, nên các thay đổi của chúng đi vào cùng một đơn vị công việc. Request kế tiếp nhận một instance mới. Container dispose các object disposable scoped và transient khi request kết thúc, còn singleton khi ứng dụng tắt.

### Vấn đề captive dependency

Một service không được phụ thuộc vào service có vòng đời **ngắn hơn**:

```csharp
builder.Services.AddSingleton<ReportCache>();     // sống mãi mãi
public class ReportCache(ShopDbContext db) { }     // DbContext là scoped
```

Singleton được tạo một lần và giữ `DbContext` của request đầu tiên mãi mãi. `DbContext` không thread-safe, nên các request đồng thời cùng dùng nó một lúc, và nó cứ theo dõi thêm entity và phình to. Ở Development, cơ chế kiểm tra scope của ASP.NET Core ném lỗi cho trường hợp này ngay khi khởi động.

Nếu singleton thực sự cần làm việc với service scoped, hãy inject `IServiceScopeFactory` và tạo scope cho mỗi đơn vị công việc:

```csharp
using var scope = _scopeFactory.CreateScope();
var db = scope.ServiceProvider.GetRequiredService<ShopDbContext>();
```

Đó cũng là cách các background service (`BackgroundService`) dùng `DbContext`.

### Thread safety

Singleton được nhiều request dùng cùng lúc, nên state của chúng phải thread-safe (bất biến, `ConcurrentDictionary`, lock). Service scoped chỉ được một request dùng tại một thời điểm.

# Common mistakes

- Inject `DbContext` scoped vào singleton.
- Lưu dữ liệu riêng của người dùng trong singleton.
- Biến mọi thứ thành singleton "cho hiệu năng".
- Dùng một `DbContext` từ nhiều task song song trong cùng một request.

# In practice

Mặc định an toàn: `DbContext` và service nghiệp vụ là scoped, helper nhỏ không state là transient, bộ đệm và cấu hình là singleton. Người phỏng vấn hay hỏi ba vòng đời rồi hỏi tiếp "chuyện gì xảy ra nếu singleton phụ thuộc vào service scoped?".

# Question: life-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Giải thích ba vòng đời service trong ASP.NET Core, kèm ví dụ cho mỗi loại.

## Answer
Service transient được tạo mỗi lần được yêu cầu, nên mỗi class inject nó nhận một instance riêng; chúng phù hợp với helper nhẹ không có state, như một bộ định dạng giá. Service scoped được tạo một lần cho mỗi HTTP request và dùng chung bởi mọi thứ trong request đó; `DbContext` là ví dụ kinh điển, nên mọi service xử lý một request làm việc trong cùng một đơn vị công việc, và request kế tiếp nhận instance mới. Service singleton được tạo một lần và dùng chung cho cả ứng dụng suốt vòng đời của nó; chúng phù hợp với cấu hình, bộ đệm trong bộ nhớ hay service đồng hồ, và phải thread-safe vì nhiều request dùng chúng đồng thời.

## Key points
- Transient: mới mỗi lần
- Scoped: một cho mỗi request, DbContext
- Singleton: một cho mỗi ứng dụng, phải thread-safe
- Ví dụ phù hợp

## Why it matters
Một trong những câu hỏi phỏng vấn ASP.NET Core phổ biến nhất.

# Question: life-captive
intent: Debugging
format: OpenEnded
difficulty: 3
parent: life-explain

## Prompt
Một singleton `ProductCache` inject `ShopDbContext`. Ở production, nó thỉnh thoảng ném lỗi "A second operation was started on this context instance" và bộ nhớ tăng dần. Giải thích và sửa.

## Answer
Đây là captive dependency. `ShopDbContext` là scoped, chỉ nên sống trong một request, nhưng singleton được tạo một lần và giữ `DbContext` đầu tiên nó nhận được suốt vòng đời ứng dụng. `DbContext` không thread-safe, nên các request đồng thời dùng bộ đệm sẽ chạy các thao tác trên cùng một instance cùng lúc, gây ra lỗi đó, còn change tracker của nó cứ tích luỹ entity, nên bộ nhớ tăng. Cách sửa là không inject service scoped vào singleton: inject `IServiceScopeFactory`, tạo scope khi bộ đệm cần tải dữ liệu, lấy `DbContext` từ scope đó rồi dispose scope sau khi xong, hoặc đổi `ProductCache` thành scoped và giữ dữ liệu được lưu đệm trong `IMemoryCache`. Cơ chế kiểm tra scope ở Development lẽ ra đã phát hiện điều này khi khởi động.

## Key points
- Singleton giữ một DbContext scoped
- DbContext không thread-safe: thao tác đồng thời
- Change tracker phình to: tốn bộ nhớ
- Sửa: IServiceScopeFactory hoặc đổi vòng đời

## Why it matters
Một lỗi production thật, phổ biến, kiểm tra bạn có thực sự hiểu vòng đời không.
