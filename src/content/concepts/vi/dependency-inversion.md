---
summary: Code nghiệp vụ cấp cao nên phụ thuộc vào abstraction do chính nó sở hữu, không phải vào chi tiết cấp thấp như database hay thư viện email. Khi đó các chi tiết phụ thuộc vào abstraction.
---

# Lesson

**Nguyên lý Dependency Inversion** (chữ D trong SOLID) có hai phần:

1. Module cấp cao (quy tắc nghiệp vụ) không nên phụ thuộc vào module cấp thấp (database, email, hệ thống file). Cả hai nên phụ thuộc vào **abstraction**.
2. Abstraction không nên phụ thuộc vào chi tiết; chi tiết phụ thuộc vào abstraction.

### Chiều "thông thường"

```csharp
public class OrderService
{
    private readonly SqlOrderRepository _repo = new();   // logic nghiệp vụ phụ thuộc code SQL
    public void Place(Order order) { /* quy tắc... */ _repo.Insert(order); }
}
```

Code quan trọng (quy tắc đặt hàng) phụ thuộc vào code ít quan trọng nhất, dễ thay đổi nhất (một database cụ thể). Bạn không thể test các quy tắc mà không có database, và đổi nơi lưu trữ nghĩa là phải sửa code nghiệp vụ.

### Đảo ngược

```csharp
// Thuộc về tầng nghiệp vụ, được định hình theo những gì nó cần
public interface IOrderRepository
{
    Task AddAsync(Order order);
}

public class OrderService
{
    private readonly IOrderRepository _orders;
    public OrderService(IOrderRepository orders) => _orders = orders;
    public async Task PlaceAsync(Order order) { /* quy tắc... */ await _orders.AddAsync(order); }
}

// Ở tầng dữ liệu: chi tiết phụ thuộc vào abstraction
public class EfOrderRepository : IOrderRepository { /* code EF Core */ }
```

Mũi tên phụ thuộc giờ chỉ **về phía** code nghiệp vụ: tầng dữ liệu tham chiếu tới interface; tầng nghiệp vụ không biết gì về EF Core.

### Nguyên lý và kỹ thuật

- **Dependency inversion** là *nguyên lý*: phụ thuộc vào abstraction.
- **Dependency injection** là *kỹ thuật* biến nó thành thực tế: truyền implementation từ bên ngoài vào.
- **DI container** là *công cụ* tự động hoá việc inject.

# Common mistakes

- Coi DIP, DI và DI container là cùng một thứ.
- Tạo một interface sao y một class, đặt ngay cạnh nó, chỉ thêm một file mà không đảo ngược gì cả.
- Áp dụng cho mọi thứ, kể cả value object đơn giản và helper không có tác động ra bên ngoài.

# In practice

DIP là lý do các kiến trúc phân tầng hay "clean" đặt interface như `IOrderRepository` hay `IEmailSender` trong project lõi và implementation trong project infrastructure. Với ứng dụng nhỏ, điều rút ra thực tế rất đơn giản: logic nghiệp vụ không nên tự tạo client database hay HTTP.

# Question: dip-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Nguyên lý Dependency Inversion là gì, và nó khác dependency injection thế nào?

## Answer
Nguyên lý Dependency Inversion nói code nghiệp vụ cấp cao không nên phụ thuộc vào chi tiết cấp thấp như một database hay thư viện email cụ thể; cả hai nên phụ thuộc vào một abstraction, và abstraction nên được định hình theo nhu cầu của code nghiệp vụ. Ví dụ, `OrderService` phụ thuộc vào interface `IOrderRepository`, và một class EF Core implement nó, nên phụ thuộc chỉ về phía tầng nghiệp vụ thay vì đi ra xa. Dependency injection là kỹ thuật để đạt được điều đó: implementation cụ thể được truyền từ bên ngoài vào, thường qua constructor. DI container chỉ là công cụ tự động hoá việc inject. Vậy DIP là nguyên lý, DI là kỹ thuật, container là công cụ.

## Key points
- Code cấp cao phụ thuộc vào abstraction, không phải chi tiết
- Abstraction thuộc về phía nghiệp vụ
- Ví dụ như `IOrderRepository`
- DIP là nguyên lý, DI là kỹ thuật, container là công cụ

## Why it matters
Phân biệt được ba thứ này là cách phổ biến để kiểm tra độ sâu về SOLID.

# Question: dip-which
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: dip-explain

## Prompt
Phiên bản `ReportService` nào tuân theo nguyên lý Dependency Inversion?

## Choices
- [ ] Constructor làm `_storage = new AzureBlobStorage(connectionString);` :: Class nghiệp vụ tự tạo và phụ thuộc vào một chi tiết lưu trữ cụ thể.
- [x] Constructor nhận một `IReportStorage` được định nghĩa cùng chỗ với logic báo cáo :: Service phụ thuộc vào abstraction do nó sở hữu; implementation Azure phụ thuộc vào abstraction đó.
- [ ] Một lời gọi static `AzureBlobStorage.Upload(...)` bên trong method :: Lời gọi static vẫn là phụ thuộc cứng vào chi tiết cụ thể.

## Answer
Phiên bản nhận `IReportStorage` qua constructor. Service chỉ phụ thuộc vào một abstraction được định hình theo nhu cầu của nó, và class riêng cho Azure implement nó. Tạo class cụ thể bằng `new` hay gọi static đều gắn code nghiệp vụ với chi tiết.

## Key points
- Phụ thuộc vào abstraction
- Implementation được cung cấp từ bên ngoài

## Why it matters
Kiểm tra bạn có nhận ra nguyên lý trong code không.
