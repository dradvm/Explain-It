---
summary: Unit test kiểm tra một phần logic độc lập, nhanh. Integration test kiểm tra các phần thật hoạt động cùng nhau. Bạn cần cả hai, với số lượng khác nhau.
---

# Lesson

Test tồn tại để bạn có thể thay đổi code mà không sợ hãi. Các loại test khác nhau mang lại sự tự tin đó với chi phí khác nhau.

### Unit test

Một **unit test** kiểm tra một phần logic nhỏ, một method hay một class, với các phụ thuộc bên ngoài được thay bằng bản giả. Nó chạy trong vài mili giây và chỉ thẳng tới logic bị hỏng khi thất bại.

```csharp
[Fact]
public void Discount_is_capped_at_50_percent()
{
    var calculator = new DiscountCalculator();

    var price = calculator.Apply(price: 100m, discountPercent: 80);

    Assert.Equal(50m, price);
}
```

Cấu trúc **Arrange, Act, Assert** giữ test dễ đọc: chuẩn bị, làm một việc, kiểm tra kết quả.

### Integration test

Một **integration test** kiểm tra nhiều phần thật hoạt động cùng nhau: code của bạn với database thật, hoặc một endpoint API đi qua toàn bộ pipeline ASP.NET Core.

```csharp
public class ProductsApiTests : IClassFixture<WebApplicationFactory<Program>>
{
    private readonly HttpClient _client;
    public ProductsApiTests(WebApplicationFactory<Program> factory) => _client = factory.CreateClient();

    [Fact]
    public async Task Unknown_product_returns_404()
    {
        var response = await _client.GetAsync("/api/products/999999");
        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
    }
}
```

Nó bắt được những vấn đề unit test không thấy: sai thứ tự middleware, ánh xạ database hỏng, đăng ký DI cấu hình sai. Nó chậm hơn và, khi thất bại, bạn phải đào bới để tìm nguyên nhân.

### Mỗi loại bao nhiêu

Hướng dẫn thông thường là **kim tự tháp test**: nhiều unit test nhanh cho logic nghiệp vụ, ít integration test hơn cho các luồng quan trọng qua hạ tầng thật, và rất ít test giao diện end-to-end chậm ở đỉnh.

| | Unit | Integration |
|---|---|---|
| Phạm vi | Một class hoặc method | Nhiều phần, hạ tầng thật |
| Tốc độ | Mili giây | Giây |
| Tìm ra | Lỗi logic | Lỗi nối dây và cấu hình |
| Khi thất bại chỉ tới | Đúng logic đó | Đâu đó trên đường đi |

# Common mistakes

- Gọi một test chạm vào database thật là "unit test".
- Mock mọi thứ, nên test chỉ chứng minh các mock được gọi đúng như đã viết.
- Test chi tiết implementation private, nên mỗi lần refactor đều làm hỏng test.
- Chỉ có test end-to-end: chậm, chập chờn, và mơ hồ khi thất bại.

# In practice

Test các quy tắc sẽ gây hại nếu hỏng (giá, quyền, lịch) bằng unit test, và các luồng then chốt (đăng ký, đặt hàng) bằng vài integration test. Một test không bao giờ thất bại khi code hỏng còn tệ hơn không có test: nó cho sự tự tin giả.

# Question: ut-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa unit test và integration test là gì? Vì sao chúng ta cần cả hai?

## Answer
Unit test kiểm tra một đơn vị logic, như một method hay class, một cách độc lập, với các phụ thuộc bên ngoài như database được thay bằng bản giả. Nó nhanh và, khi thất bại, chỉ thẳng tới logic bị hỏng. Integration test kiểm tra nhiều thành phần thật hoạt động cùng nhau, ví dụ một endpoint API chạy qua pipeline thật với database thật hoặc chạy trong container. Nó chậm hơn nhưng bắt được những vấn đề unit test không thấy, như lỗi cấu hình, ánh xạ hay nối dây. Chúng ta cần cả hai vì unit test bao phủ rẻ nhiều trường hợp của logic nghiệp vụ, còn integration test chứng minh các phần thực sự kết nối được với nhau.

## Key points
- Unit: một phần, độc lập, bản giả cho phụ thuộc
- Integration: các phần thật cùng nhau
- Tốc độ và độ chính xác khi thất bại khác nhau
- Mỗi loại bắt được lỗi mà loại kia bỏ sót

## Why it matters
Câu hỏi về test xuất hiện trong hầu hết buổi phỏng vấn fresher, kể cả vị trí frontend.

# Question: ut-choose
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Bạn thêm một quy tắc: "đơn trên 2.000.000 VND được miễn phí vận chuyển, trừ khi địa chỉ ở nước ngoài". Bạn sẽ viết những test nào, và thuộc loại nào?

## Answer
Quy tắc là logic nghiệp vụ, nên tôi bao phủ nó bằng unit test trên class tính phí vận chuyển, mỗi trường hợp có ý nghĩa một test: ngay dưới ngưỡng, đúng bằng ngưỡng, trên ngưỡng với địa chỉ trong nước, và trên ngưỡng với địa chỉ nước ngoài. Điều đó kiểm tra cả giá trị biên lẫn ngoại lệ. Sau đó là một integration test qua endpoint thanh toán, xác nhận phí vận chuyển API trả về phản ánh đúng quy tắc, chứng minh bộ tính phí thực sự được nối vào luồng thanh toán. Tôi sẽ không viết integration test cho mọi tổ hợp, vì unit test đã bao phủ chúng một cách rẻ.

## Key points
- Unit test cho chính quy tắc
- Bao phủ giá trị biên và trường hợp ngoại lệ
- Một integration test để chứng minh nối dây
- Giải thích vì sao không phải trường hợp nào cũng cần integration test

## Why it matters
Cho thấy bạn quyết định được test cái gì, không chỉ test thế nào.
