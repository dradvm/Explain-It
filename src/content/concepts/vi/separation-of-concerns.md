---
summary: Tách biệt mối quan tâm (separation of concerns) nghĩa là mỗi phần của chương trình xử lý một loại vấn đề, như HTTP, quy tắc nghiệp vụ hay lưu trữ, để bạn hiểu và thay đổi một phần mà không chạm vào các phần khác.
---

# Lesson

Một **concern** (mối quan tâm) là một loại vấn đề riêng mà chương trình phải xử lý: giao tiếp HTTP, validate input, áp dụng quy tắc nghiệp vụ, lưu dữ liệu, gửi email, hiển thị giao diện. **Separation of concerns (SoC)** nghĩa là giữ chúng ở những nơi khác nhau, để mỗi phần chỉ có một loại hiểu biết.

### Mọi thứ trộn lẫn

```csharp
[HttpPost("orders")]
public IActionResult Create(OrderRequest req)
{
    if (req.Items.Count == 0) return BadRequest("Empty order");
    var total = req.Items.Sum(i => i.Price * i.Quantity);
    if (total > 10_000_000) total *= 0.95m;                        // quy tắc nghiệp vụ
    using var conn = new SqlConnection(_cs);                       // chi tiết lưu trữ
    conn.Execute("INSERT INTO Orders (Total) VALUES (@total)", new { total });
    new SmtpClient("smtp.shop.vn").Send("shop@shop.vn", req.Email, "Thanks!", "..."); // email
    return Ok(total);
}
```

Để đổi quy tắc giảm giá bạn phải đọc code SQL và SMTP; để test quy tắc bạn cần database và mail server.

### Đã tách biệt

```csharp
[HttpPost("orders")]
public async Task<IActionResult> Create(OrderRequest req)   // chỉ lo HTTP
{
    var order = await _orders.PlaceAsync(req.ToCommand());
    return CreatedAtAction(nameof(Get), new { id = order.Id }, order.ToResponse());
}

public class OrderService                                    // quy tắc nghiệp vụ
{
    public async Task<Order> PlaceAsync(PlaceOrder cmd)
    {
        var order = Order.Create(cmd.Items);                 // quy tắc nằm trong domain
        await _repository.AddAsync(order);                   // lưu trữ sau một interface
        await _notifier.OrderPlacedAsync(order);             // email sau một interface
        return order;
    }
}
```

### SoC ở khắp nơi

- **Trang web:** HTML cho cấu trúc, CSS cho trình bày, JavaScript cho hành vi.
- **React:** component lấy và giữ dữ liệu so với component chỉ hiển thị props.
- **Backend:** controller, service và truy cập dữ liệu.

SoC là ý tưởng chung; kiến trúc phân tầng và nguyên lý đơn trách nhiệm là những cách cụ thể để áp dụng nó.

# Common mistakes

- Controller "béo" chứa quy tắc nghiệp vụ và SQL.
- Chia thành nhiều tầng chỉ chuyển dữ liệu qua lại, thêm file mà không tách biệt được gì.
- Chỉ chia theo loại file trong khi logic của một tính năng vẫn rối tung qua chúng.

# In practice

Khi đọc một method, hãy hỏi "cái này cần bao nhiêu loại hiểu biết?" Nếu để hiểu một quy tắc giảm giá bạn phải biết cú pháp SQL và cấu hình SMTP, các mối quan tâm đang bị trộn lẫn.

# Question: soc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Separation of concerns nghĩa là gì? Cho một ví dụ từ web application.

## Answer
Separation of concerns nghĩa là tổ chức code sao cho mỗi phần xử lý một loại vấn đề, như xử lý HTTP, áp dụng quy tắc nghiệp vụ, lưu dữ liệu hay gửi email, và biết càng ít càng tốt về các phần khác. Ví dụ, trong một API ASP.NET Core, controller chỉ nên chuyển đổi request và response HTTP, service áp dụng quy tắc nghiệp vụ như giảm giá, và repository hay `DbContext` lo lưu trữ. Khi đó thay đổi quy tắc giảm giá chỉ xảy ra ở một chỗ, có thể unit test mà không cần database, và không có nguy cơ làm hỏng code HTTP hay SQL.

## Key points
- Mỗi phần xử lý một loại vấn đề
- Một ví dụ web cụ thể (controller, service, truy cập dữ liệu)
- Lợi ích: thay đổi và test một mối quan tâm độc lập

## Why it matters
Một ý tưởng thiết kế nền tảng mà phần lớn câu hỏi kiến trúc dựa vào.

# Question: soc-refactor
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Hãy nhìn action controller "mọi thứ trộn lẫn" trong bài học. Liệt kê các mối quan tâm nó trộn lẫn và mô tả mỗi cái nên nằm ở đâu.

## Answer
Nó trộn năm mối quan tâm. Validate input (từ chối đơn rỗng) thuộc về ranh giới API, qua model validation hoặc một validator. Quy tắc tính giá và giảm giá là logic nghiệp vụ, thuộc về một service hoặc class domain `Order`, nơi nó có thể unit test. Truy cập database thuộc về một thành phần truy cập dữ liệu như `DbContext` hay repository, không phải SQL viết inline với connection string cứng. Gửi email thuộc về một interface như `INotifier`, lý tưởng là gửi sau khi đơn đã được lưu. Controller chỉ nên giữ lại các mối quan tâm HTTP: nhận request, gọi service, và trả đúng status code.

## Key points
- Xác định validation, quy tắc nghiệp vụ, lưu trữ, email, HTTP
- Đặt mỗi cái vào thành phần phù hợp
- Controller chỉ giữ mối quan tâm HTTP
- Nhắc tới khả năng test

## Why it matters
Biến nguyên tắc thành một cách refactor có thể làm được, đúng như cách người phỏng vấn khai thác.
