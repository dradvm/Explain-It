---
summary: Chuẩn hoá (normalization) tổ chức các bảng để mỗi sự thật chỉ được lưu một lần, ngăn các bất thường khi cập nhật, chèn và xoá. Với phần lớn ứng dụng, đạt dạng chuẩn thứ ba là mục tiêu; chỉ phi chuẩn hoá có chủ đích, vì hiệu năng đọc đã được đo đạc.
---

# Lesson

Xét một bảng rộng cho đơn hàng:

| OrderId | CustomerName | CustomerPhone | Products | ProductPrices |
|---|---|---|---|---|
| 1 | Lan | 0901 | Phone, Case | 9000000, 200000 |
| 2 | Lan | 0901 | Charger | 300000 |

Các vấn đề, gọi là **bất thường (anomaly)**:

- **Bất thường khi cập nhật:** Lan đổi số điện thoại; bạn phải cập nhật mọi đơn của cô ấy, và sót một đơn sẽ để lại dữ liệu mâu thuẫn.
- **Bất thường khi chèn:** bạn không thể ghi nhận một khách hàng mới cho đến khi họ đặt đơn.
- **Bất thường khi xoá:** xoá đơn duy nhất của Lan làm mất luôn thông tin cô ấy tồn tại.

**Chuẩn hoá** tách dữ liệu sao cho mỗi sự thật nằm ở đúng một chỗ.

### Dạng chuẩn thứ nhất (1NF)

Mỗi cột chứa một giá trị đơn, nguyên tử; không có danh sách hay nhóm lặp. Cột `Products` ở trên vi phạm nó. Hãy tách thành mỗi dòng đơn hàng một dòng.

### Dạng chuẩn thứ hai (2NF)

Đạt 1NF, cộng mọi cột không phải khoá phụ thuộc vào **toàn bộ** khoá chính. Trong `OrderLines(OrderId, ProductId, Quantity, ProductName)` với khoá `(OrderId, ProductId)`, `ProductName` chỉ phụ thuộc vào `ProductId`, nên nó thuộc về `Products`.

### Dạng chuẩn thứ ba (3NF)

Đạt 2NF, cộng không cột không-khoá nào phụ thuộc vào cột không-khoá khác. Trong `Orders(Id, CustomerId, CustomerPhone)`, `CustomerPhone` phụ thuộc vào `CustomerId`, không phải vào đơn hàng, nên nó thuộc về `Customers`.

Một câu tóm tắt dễ nhớ: mọi cột không phải khoá phụ thuộc vào **khoá, toàn bộ khoá, và chỉ khoá mà thôi**.

### Kết quả

```text
Customers(Id, Name, Phone)
Orders(Id, CustomerId, CreatedAt)
Products(Id, Name, Price)
OrderLines(OrderId, ProductId, Quantity, UnitPrice)
```

Lưu ý `UnitPrice` trên `OrderLines`: đó là giá **tại thời điểm mua**, một sự thật khác với giá hiện tại của sản phẩm, nên nó không phải trùng lặp.

### Phi chuẩn hoá (denormalization)

Join tốn thời gian. Hệ thống đọc nhiều đôi khi cố ý lưu dữ liệu dư thừa, như `OrderCount` trên `Customers` hay một bảng báo cáo, chấp nhận công sức giữ chúng đồng bộ. Hãy làm có chủ đích, vì nhu cầu đã được đo, không phải do vô tình.

# Common mistakes

- Lưu danh sách phân tách bằng dấu phẩy trong một cột.
- Sao chép thông tin khách hàng vào mọi đơn hàng "cho tiện".
- Coi một bản chụp lịch sử, như giá đã trả, là dư thừa.
- Chuẩn hoá tới cực đoan, hoặc phi chuẩn hoá mà không có lý do đã đo được.

# In practice

Ở chỗ làm bạn hiếm khi gọi tên các dạng chuẩn, nhưng bạn sẽ liên tục phải quyết định "cột này có thuộc về bảng này không?". Câu hỏi cần đặt ra là: nếu sự thật này thay đổi, tôi phải cập nhật bao nhiêu dòng?

# Question: norm-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Chuẩn hoá là gì, và 1NF, 2NF, 3NF là gì?

## Answer
Chuẩn hoá là tổ chức các bảng để mỗi sự thật chỉ được lưu một lần, tránh các bất thường khi cập nhật, chèn và xoá, như phải đổi số điện thoại của khách hàng trên mọi dòng đơn hàng. Dạng chuẩn thứ nhất yêu cầu mỗi cột chứa một giá trị nguyên tử, không có danh sách hay nhóm lặp. Dạng chuẩn thứ hai yêu cầu đạt 1NF và mọi cột không phải khoá phụ thuộc vào toàn bộ khoá chính, điều này quan trọng với khoá kép; tên sản phẩm trong bảng dòng đơn hàng có khoá là đơn hàng và sản phẩm chỉ phụ thuộc vào sản phẩm, nên nó chuyển sang bảng sản phẩm. Dạng chuẩn thứ ba yêu cầu đạt 2NF và các cột không-khoá không phụ thuộc vào cột không-khoá khác; số điện thoại khách hàng trong bảng đơn hàng phụ thuộc vào ID khách hàng, nên nó chuyển sang bảng khách hàng.

## Key points
- Mục đích: lưu mỗi sự thật một lần, tránh bất thường
- 1NF: giá trị nguyên tử
- 2NF: phụ thuộc vào toàn bộ khoá
- 3NF: không phụ thuộc giữa các cột không-khoá
- Có ví dụ

## Why it matters
Câu hỏi lý thuyết database tiêu chuẩn cho fresher.

# Question: norm-price
intent: Design
format: OpenEnded
difficulty: 2
parent: norm-explain

## Prompt
Một đồng đội nói lưu `UnitPrice` trên `OrderLines` vi phạm chuẩn hoá vì `Products` đã có `Price`. Bạn có đồng ý không?

## Answer
Không. Đó là hai sự thật khác nhau. `Products.Price` là giá bán hiện tại, thay đổi theo thời gian. `OrderLines.UnitPrice` là giá khách hàng thực sự đã trả tại thời điểm mua, không bao giờ được thay đổi sau đó, nếu không hoá đơn cũ và báo cáo doanh thu sẽ thay đổi mỗi khi giá được cập nhật. Chuẩn hoá loại bỏ việc lưu trùng cùng một sự thật; nó không cấm ghi lại một bản chụp lịch sử. Điều tương tự áp dụng cho những thứ như địa chỉ giao hàng được ghi lại trên đơn hàng dù khách hàng có thể đổi địa chỉ sau này.

## Key points
- Giá hiện tại và giá lúc mua là hai sự thật khác nhau
- Đơn cũ không được thay đổi khi giá thay đổi
- Bản chụp không phải là dư thừa

## Why it matters
Cho thấy bạn áp dụng chuẩn hoá với sự hiểu biết thay vì máy móc.
