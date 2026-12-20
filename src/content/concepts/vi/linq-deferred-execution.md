---
summary: Phần lớn truy vấn LINQ không chạy lúc bạn viết; chúng chạy mỗi lần bạn duyệt qua chúng. Biết khi nào truy vấn thực thi giúp tránh việc lặp lại và kết quả bất ngờ.
---

# Lesson

Một truy vấn LINQ như `Where` hay `Select` chỉ dựng một **bản mô tả** công việc. Không gì được lọc cho đến khi có thứ duyệt qua kết quả: một `foreach`, `ToList()`, `Count()`, `First()` và tương tự. Đây là **deferred execution** (thực thi trì hoãn).

```csharp
var numbers = new List<int> { 1, 2, 3 };
var big = numbers.Where(n => n > 1); // chưa có gì chạy

numbers.Add(4);

Console.WriteLine(string.Join(",", big)); // 2,3,4: chạy lúc này, thấy cả số 4
```

### Các toán tử thực thi ngay

Các method phải tạo ra một giá trị duy nhất hoặc một collection cụ thể chạy ngay lập tức: `ToList`, `ToArray`, `ToDictionary`, `Count`, `Sum`, `First`, `Any`, `Max`.

### Duyệt nhiều lần

Mỗi lần duyệt một truy vấn trì hoãn sẽ chạy lại toàn bộ pipeline.

```csharp
var active = users.Where(u => IsActive(u)); // IsActive tốn kém

if (active.Any())                // chạy bộ lọc
    foreach (var u in active)    // chạy bộ lọc lần nữa
        Send(u);
```

Hãy gọi `ToList()` một lần khi bạn dùng kết quả nhiều hơn một lần, hoặc khi nguồn dữ liệu có thể thay đổi ngay dưới chân bạn.

### `IEnumerable` và `IQueryable`

Với EF Core, truy vấn trên `IQueryable<T>` được dịch thành SQL và database thực thi khi được duyệt. Nếu bạn gọi `AsEnumerable()` hoặc `ToList()` quá sớm, các bộ lọc còn lại chạy trong bộ nhớ trên mọi dòng đã tải:

```csharp
// Tải cả bảng, rồi lọc bằng C#
var bad = db.Orders.ToList().Where(o => o.Total > 100);

// Lọc bằng SQL, chỉ tải các dòng khớp
var good = db.Orders.Where(o => o.Total > 100).ToList();
```

# Common mistakes

- Giả định `Where` chạy ngay và trả về một bản chụp.
- Duyệt một truy vấn tốn kém nhiều lần.
- Gọi `ToList()` trước khi lọc một truy vấn EF Core.
- Trả về một truy vấn trì hoãn từ method mà `DbContext` của nó bị dispose trước khi nơi gọi duyệt nó.

# In practice

Deferred execution là thứ cho phép bạn ghép truy vấn từng bước và cho phép EF Core biến cả chuỗi thành một câu SQL. Thói quen cần xây dựng: biết mỗi truy vấn được duyệt ở đâu, cụ thể hoá một lần khi dùng lại kết quả, và giữ bộ lọc trên `IQueryable` để chúng chạy trong database.

# Question: linq-predict
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Đoạn này in ra gì?

```csharp
var list = new List<int> { 1, 2, 3 };
var evens = list.Where(n => n % 2 == 0);
list.Add(4);
Console.WriteLine(evens.Count());
```

## Choices
- [ ] `1` :: Điều đó chỉ đúng nếu `Where` chụp lại dữ liệu lúc được gọi.
- [x] `2` :: Truy vấn chạy ở `Count()`, sau khi 4 đã được thêm, nên nó tìm thấy 2 và 4.
- [ ] `0` :: Bộ lọc có tìm thấy số chẵn.

## Answer
Nó in ra `2`. `Where` là trì hoãn: nó chạy khi `Count()` duyệt qua, lúc đó danh sách chứa 1, 2, 3, 4, nên nó đếm được 2 và 4.

## Key points
- `Where` là trì hoãn
- `Count()` kích hoạt thực thi trên danh sách hiện tại

## Why it matters
Bằng chứng đơn giản nhất cho thấy bạn biết LINQ thực sự chạy lúc nào.

# Question: linq-ef-scenario
intent: Scenario
format: OpenEnded
difficulty: 3
parent: linq-predict

## Prompt
Một endpoint trả về "các đơn trên 1.000.000 VND" chạy nhanh khi phát triển nhưng mất 20 giây ở production. Code là `db.Orders.ToList().Where(o => o.Total > 1_000_000)`. Giải thích chuyện gì đang xảy ra và sửa nó.

## Answer
`ToList()` thực thi truy vấn ngay lập tức, nên EF Core chạy `SELECT * FROM Orders` và tải mọi đơn hàng vào bộ nhớ; `Where` sau đó lọc bằng C#. Với database phát triển nhỏ thì rẻ, nhưng production có hàng triệu dòng, nên endpoint phải truyền và cụ thể hoá cả bảng. Cách sửa là lọc trước khi cụ thể hoá: `db.Orders.Where(o => o.Total > 1_000_000).ToList()`, để điều kiện trở thành mệnh đề `WHERE` của SQL và chỉ các dòng khớp được tải. Tôi cũng sẽ cân nhắc index trên `Total`, chỉ chọn các cột cần thiết, và phân trang kết quả.

## Key points
- `ToList()` thực thi truy vấn và tải cả bảng
- Bộ lọc sau đó chạy trong bộ nhớ
- Sửa: lọc trên `IQueryable` để nó thành SQL
- Nhắc tới index, projection hoặc phân trang

## Why it matters
Một lỗi hiệu năng thực tế rất phổ biến trong ứng dụng .NET.
