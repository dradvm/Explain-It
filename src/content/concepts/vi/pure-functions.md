---
summary: Hàm thuần (pure function) trả về cùng một kết quả với cùng input và không thay đổi gì bên ngoài nó. Code thuần dễ test và dễ suy luận; side effect nên được đẩy ra rìa.
---

# Lesson

Một hàm là **thuần** khi:

1. Kết quả của nó **chỉ phụ thuộc vào input**: cùng input, cùng output, mọi lúc.
2. Nó **không có side effect**: không sửa đối số, state toàn cục, file, database, console hay mạng.

```csharp
// Thuần
decimal Total(IEnumerable<decimal> prices, decimal taxRate) =>
    prices.Sum() * (1 + taxRate);

// Không thuần: phụ thuộc đồng hồ và ghi log
decimal TotalWithLog(IEnumerable<decimal> prices)
{
    var rate = DateTime.Now.Month == 12 ? 0.08m : 0.1m; // input ẩn
    var total = prices.Sum() * (1 + rate);
    _log.Info($"Total {total}");                        // side effect
    return total;
}
```

### Vì sao điều này quan trọng

- **Dễ test:** gọi với input, kiểm tra output. Không cần chuẩn bị, không cần bản giả.
- **Dễ đoán:** bạn hiểu nó chỉ bằng cách đọc riêng nó.
- **An toàn khi tái sử dụng và chạy song song:** không có gì dùng chung.

### Side effect là cần thiết, nên hãy khoanh vùng chúng

Chương trình tồn tại để tạo ra tác động: lưu dữ liệu, gửi email, hiển thị màn hình. Mục tiêu không phải là không có side effect, mà là **lõi thuần với tác động ở rìa**: tính toán quyết định trong hàm thuần, rồi làm I/O ở một lớp ngoài mỏng.

```csharp
// Quyết định thuần
decimal DiscountFor(Customer c, DateOnly today) =>
    c.Birthday.Month == today.Month ? 0.1m : 0m;

// Lớp vỏ không thuần
var discount = DiscountFor(customer, DateOnly.FromDateTime(_clock.Now));
await _orders.SaveAsync(order with { Discount = discount });
```

Truyền ngày vào, thay vì đọc `DateTime.Now` bên trong, biến một quy tắc khó test thành quy tắc thuần.

# Common mistakes

- Nghĩ "thuần" nghĩa là "không có tham số" hoặc "trả về void".
- Input ẩn: đọc `DateTime.Now`, số ngẫu nhiên hay configuration bên trong logic nghiệp vụ.
- Thay đổi đối số (ví dụ sắp xếp tại chỗ danh sách của nơi gọi) rồi gọi đó là helper thuần.

# In practice

Component React được mong đợi render thuần từ props và state, đó là lý do side effect được đặt trong `useEffect`. Ở backend, giữ các quy tắc tính giá, validation và phân quyền thuần giúp chúng rẻ để unit test.

# Question: pf-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Hàm thuần là gì, và vì sao hàm thuần hữu ích?

## Answer
Hàm thuần luôn trả về cùng kết quả với cùng input và không có side effect: nó không thay đổi đối số, state toàn cục, hay thứ gì bên ngoài như file, database hay console. Điều đó khiến nó dễ test, vì bạn chỉ cần gọi và kiểm tra output mà không cần chuẩn bị hay bản giả; dễ hiểu khi đọc riêng; và an toàn khi tái sử dụng hay chạy song song. Chương trình thực tế vẫn cần side effect, nên cách làm thông thường là giữ logic nghiệp vụ thuần và đẩy I/O ra một lớp ngoài mỏng.

## Key points
- Cùng input cho cùng output
- Không có side effect
- Lợi ích: test, suy luận, an toàn khi song song
- Lõi thuần, side effect ở rìa

## Why it matters
Nền tảng cho thiết kế dễ test và cho cách React muốn component được viết.

# Question: pf-refactor
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Method này khó unit test. Vì sao, và bạn sẽ thay đổi nó thế nào?

```csharp
public bool IsLate(Invoice invoice) => DateTime.Now > invoice.DueDate;
```

## Answer
Nó đọc thời gian hiện tại bên trong method, một input ẩn, nên kết quả thay đổi tuỳ lúc test chạy; bạn không thể test tin cậy các trường hợp "trễ" và "không trễ". Tôi sẽ truyền thời gian vào, `bool IsLate(Invoice invoice, DateTime now) => now > invoice.DueDate;`, khiến nó thuần và test dễ dàng với bất kỳ ngày nào. Nơi gọi cung cấp thời gian, lý tưởng là từ một abstraction đồng hồ được inject như `TimeProvider`, nên production dùng thời gian thật còn test dùng thời gian cố định.

## Key points
- `DateTime.Now` là input ẩn
- Truyền thời gian làm tham số
- Dùng đồng hồ có thể inject ở nơi gọi

## Why it matters
Cho thấy bạn biến được nguyên tắc thành một cách refactor cụ thể, phổ biến.
