---
summary: Exception báo rằng một method không làm được việc của nó. Throw khi hợp đồng bị phá vỡ, chỉ catch ở nơi bạn thực sự xử lý được.
---

# Lesson

Một exception nói rằng: *method này không làm được điều nó đã hứa*. Nó tháo ngược call stack cho đến khi có code nào đó catch nó. Nếu không ai catch, chương trình (hoặc request hiện tại) thất bại.

### Khi nào throw

Throw khi nơi gọi phá vỡ hợp đồng hoặc công việc thực sự không thể hoàn thành: tham số không hợp lệ, file bắt buộc phải đọc bị thiếu, database bị sập.

```csharp
public void Withdraw(decimal amount)
{
    if (amount <= 0)
        throw new ArgumentOutOfRangeException(nameof(amount), "Amount must be positive.");
    if (amount > Balance)
        throw new InvalidOperationException("Insufficient funds.");
    Balance -= amount;
}
```

**Đừng** dùng exception cho các kết quả bình thường, có thể dự đoán. "Không tìm thấy người dùng" khi tìm kiếm là kết quả bình thường: trả về `null`, danh sách rỗng, hoặc dùng mẫu `TryXxx` như `int.TryParse`.

### Khi nào catch

Chỉ catch exception ở nơi bạn làm được điều gì đó hữu ích với nó:

- **Phục hồi:** thử lại, dùng giá trị mặc định, hỏi lại người dùng.
- **Chuyển đổi:** bọc lỗi cấp thấp thành lỗi có ý nghĩa ở tầng này, giữ lỗi gốc làm `InnerException`.
- **Báo cáo ở ranh giới:** ghi log và trả về lỗi gọn gàng ở rìa hệ thống (một global handler trong web API).

Ở mọi nơi khác, hãy để nó lan lên.

### `finally` và `using`

`finally` chạy dù có exception hay không, nên đó là nơi giải phóng tài nguyên. `using` là cách viết tắt của `try/finally` gọi `Dispose`.

### Throw lại

```csharp
catch (Exception ex)
{
    _log.LogError(ex, "Import failed");
    throw;      // giữ nguyên stack trace gốc
    // throw ex; // đặt lại stack trace: tránh dùng
}
```

# Common mistakes

- Nuốt exception bằng `catch { }` rỗng, che giấu lỗi.
- Catch `Exception` ở khắp nơi thay vì ở vài ranh giới.
- Dùng `throw ex;` và mất stack trace gốc.
- Dùng exception cho luồng điều khiển bình thường, như validate input của người dùng.

# In practice

Trong một API ASP.NET Core, phần lớn code không catch gì cả. Lỗi validation thành response `400` qua model validation, trường hợp "không tìm thấy" có thể dự đoán thì trả thẳng `404`, và một global exception handler ghi log mọi thứ bất ngờ và trả về `500` với thông điệp an toàn. Như vậy code nghiệp vụ gọn gàng và đảm bảo không lỗi nào bị bỏ qua mà không có log.

# Question: ex-when-throw
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Khi nào một method nên throw exception, và khi nào nên trả về một kết quả?

## Answer
Một method nên throw khi nó không thể hoàn thành hợp đồng: nơi gọi truyền input không hợp lệ, hoặc thứ nó phụ thuộc bị lỗi, như file bị thiếu hay database không kết nối được. Đó là những tình huống ngoại lệ mà method không tự xử lý được. Khi một "thất bại" là kết quả bình thường, có thể dự đoán, như tìm kiếm không thấy gì hay input người dùng không parse được, nó nên trả về một kết quả: `null`, collection rỗng, giá trị boolean từ method kiểu `TryParse`, hoặc một result object. Exception chậm hơn và khiến luồng điều khiển khó theo dõi, nên không nên dùng cho rẽ nhánh thông thường.

## Key points
- Throw khi method không giữ được hợp đồng
- Kết quả có thể dự đoán nên là giá trị trả về, không phải exception
- Nêu phương án thay thế: `TryXxx`, `null`/rỗng, result object
- Nhắc tới chi phí hoặc độ khó đọc khi dùng exception làm luồng điều khiển

## Why it matters
Làm sai điều này dẫn tới hoặc ứng dụng hay crash, hoặc code ngập trong try/catch.

# Question: ex-debug-swallow
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Người dùng báo lưu hồ sơ "không có tác dụng gì": không có lỗi, nhưng thay đổi bị mất. Bạn tìm thấy đoạn code này. Sai ở đâu, và bạn sẽ sửa thế nào?

```csharp
public void SaveProfile(Profile profile)
{
    try
    {
        _db.Profiles.Update(profile);
        _db.SaveChanges();
    }
    catch (Exception)
    {
    }
}
```

## Answer
`catch` rỗng nuốt mọi exception, nên khi `SaveChanges` thất bại (lỗi validation, xung đột concurrency, mất kết nối) không ai biết: người dùng thấy thành công và dữ liệu bị mất. Cách sửa là bỏ try/catch ở đây và để exception lan lên một global handler ghi log và trả lỗi cho người dùng. Nếu có một lỗi cụ thể mà method này xử lý được, như xung đột concurrency, chỉ catch đúng kiểu exception đó và xử lý có ý nghĩa, ví dụ báo cho người dùng rằng ai đó khác đã sửa hồ sơ.

## Key points
- Xác định catch rỗng là nguyên nhân
- Giải thích hậu quả: lỗi bị che giấu, người dùng thấy thành công giả
- Sửa: để nó lan lên ranh giới có ghi log và báo lỗi
- Chỉ catch exception cụ thể mà bạn thực sự xử lý được

## Mistakes
- "Sửa" bằng cách thêm một dòng log nhưng vẫn trả về như thể đã thành công

## Why it matters
Lỗi im lặng là một trong những lỗi tốn kém nhất để tìm ra ở production.

# Question: ex-throw-vs-throw-ex
intent: Comparison
format: SingleChoice
difficulty: 2
parent: ex-debug-swallow

## Prompt
Bên trong khối `catch (Exception ex)`, bạn muốn ghi log rồi throw lại. Khác biệt giữa `throw;` và `throw ex;` là gì?

## Choices
- [ ] Không khác gì; cả hai đều throw lại cùng một exception :: Chúng throw lại cùng một object, nhưng không cùng stack trace.
- [x] `throw;` giữ stack trace gốc; `throw ex;` đặt lại nó về dòng hiện tại :: Đúng. Với `throw ex;`, trace bắt đầu từ khối catch, che giấu nơi lỗi thực sự xảy ra.
- [ ] Cần `throw ex;` để giữ inner exception :: Inner exception không bị ảnh hưởng; thứ thay đổi là stack trace.

## Answer
`throw;` throw lại exception hiện tại và giữ nguyên stack trace gốc. `throw ex;` throw lại cùng object nhưng đặt lại stack trace về khối catch, nên log không còn cho thấy lỗi đến từ đâu. Hãy dùng `throw;`, hoặc bọc nó trong một exception mới với lỗi gốc làm `InnerException`.

## Key points
- `throw;` giữ nguyên stack trace
- `throw ex;` đặt lại nó về vị trí throw lại

## Why it matters
Một stack trace chỉ sai chỗ tốn hàng giờ debug.
