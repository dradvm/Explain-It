---
summary: Caching giữ lại kết quả của công việc tốn kém để các request sau nhanh hơn. Cache trong bộ nhớ là riêng của từng server, cache phân tán như Redis được dùng chung, và HTTP caching cho phép trình duyệt và CDN tái sử dụng response. Phần khó là quyết định khi nào dữ liệu trong cache đã cũ.
---

# Lesson

Trang danh mục sản phẩm chạy cùng một truy vấn database hàng nghìn lần mỗi phút, trong khi dữ liệu chỉ đổi vài lần một ngày. **Caching** lưu lại kết quả và tái sử dụng nó.

### Cache trong bộ nhớ

```csharp
builder.Services.AddMemoryCache();

public class CategoryService(IMemoryCache cache, ShopDbContext db)
{
    public Task<List<CategoryDto>> GetAllAsync() =>
        cache.GetOrCreateAsync("categories:all", entry =>
        {
            entry.AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(10);
            return db.Categories.AsNoTracking().Select(c => new CategoryDto(c.Id, c.Name)).ToListAsync();
        })!;
}
```

Rất nhanh, nhưng mỗi instance server có bản **riêng**, và mất khi khởi động lại.

### Cache phân tán

`IDistributedCache` dùng **Redis** (hoặc SQL Server) phía sau được mọi instance dùng chung và vẫn còn khi ứng dụng khởi động lại. Nó chậm hơn bộ nhớ (thêm một lượt mạng, phải serialize) nhưng nhất quán giữa các server. **HybridCache** (.NET 9+) kết hợp một lớp bộ nhớ cục bộ với một lớp phân tán, và ngăn nhiều request cùng lúc dựng lại cùng một mục.

### HTTP caching

Response có thể báo cho trình duyệt và CDN tái sử dụng chúng:

- `Cache-Control: public, max-age=300` cho dữ liệu giống nhau với mọi người.
- `ETag` + `If-None-Match`: server trả `304 Not Modified` mà không gửi lại body.
- **Output caching** (`app.UseOutputCache()`, `[OutputCache]`) lưu toàn bộ response ở server.

Không bao giờ để cache dùng chung lưu response **riêng của từng người dùng** (dùng `Cache-Control: private` hoặc `no-store` cho dữ liệu cá nhân).

### Vô hiệu hoá cache: phần khó

- **Hết hạn theo thời gian** (tuyệt đối hoặc trượt) đơn giản: dữ liệu có thể cũ tối đa bằng TTL.
- **Xoá chủ động** khi dữ liệu thay đổi: `cache.Remove("categories:all")` sau khi cập nhật. Với cache trong bộ nhớ trên nhiều server, chỉ server xử lý cập nhật mới xoá bản của nó.
- Chọn TTL theo mức độ cũ có thể chấp nhận: mô tả sản phẩm cũ vài phút không sao, còn số tồn kho và giá lúc thanh toán thì không nên cache.

### Khi nào không nên cache

Dữ liệu phải chính xác tuyệt đối (số dư, tồn kho lúc mua), dữ liệu thay đổi liên tục, hoặc truy vấn vốn đã nhanh. Hãy sửa truy vấn chậm và index thiếu trước; caching che giấu vấn đề và thêm độ phức tạp.

# Common mistakes

- Cache dữ liệu riêng của người dùng dưới một key dùng chung, khiến dữ liệu người này hiện cho người khác.
- Dùng cache trong bộ nhớ khi có nhiều instance mà vẫn mong dữ liệu nhất quán.
- Không đặt thời hạn, cache lớn vô hạn và dữ liệu không bao giờ được làm mới.
- Cache trước khi đo đạc, hoặc dùng cache để che một index bị thiếu.
- Cache entity EF vẫn đang được tracking.

# In practice

Các trường hợp hay dùng: dữ liệu tham chiếu (danh mục, cấu hình), số liệu tổng hợp tốn kém cho dashboard, response từ API bên thứ ba chậm, và HTTP caching cho tài nguyên tĩnh. Khi phỏng vấn, luôn nói rõ cache được vô hiệu hoá thế nào và chuyện gì xảy ra khi có nhiều server.

# Question: cache-design
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Endpoint danh sách sản phẩm chạy chậm và đang chạy trên ba instance server. Sản phẩm thay đổi vài lần mỗi ngày. Bạn thêm caching thế nào, và nêu những đánh đổi gì?

## Answer
Trước hết tôi kiểm tra bản thân truy vấn: index, projection và phân trang. Nếu vẫn là điểm nghẽn, tôi sẽ cache danh sách sản phẩm. Với ba instance, cache trong bộ nhớ khiến mỗi server có bản riêng, nên sau khi cập nhật các server có thể trả dữ liệu khác nhau cho đến khi mục cache hết hạn. Cache phân tán như Redis, hoặc HybridCache với Redis phía sau, được dùng chung, nên tôi có thể xoá key khi admin cập nhật sản phẩm và mọi instance đều thấy thay đổi. Tôi cũng đặt thời hạn làm lưới an toàn, ví dụ 10 phút, dùng key có chứa bộ lọc và số trang, và không bao giờ cache dữ liệu riêng của người dùng dưới key dùng chung. Giá và tồn kho lúc thanh toán luôn được đọc từ database. Đánh đổi là dữ liệu có thể cũ, thêm hạ tầng, và độ phức tạp của việc vô hiệu hoá cache.

## Key points
- Sửa truy vấn trước
- Cache trong bộ nhớ khác nhau giữa các instance
- Cache phân tán dùng chung giữa các instance
- Xoá chủ động khi cập nhật cộng với TTL
- Key chứa tham số; không cache dữ liệu riêng người dùng hoặc dữ liệu phải chính xác

## Why it matters
Câu hỏi về caching kiểm tra tư duy hệ thống vượt ra ngoài một server.

# Question: cache-private
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Sau khi thêm `[OutputCache]` vào `GET /api/me/orders`, người dùng bắt đầu thấy đơn hàng của người khác. Vì sao?

## Choices
- [ ] Output caching không tương thích với JSON :: Nó cache được mọi body response.
- [x] Response được cache dưới một key không thay đổi theo người dùng, nên response của người đầu tiên được trả cho tất cả :: Không bao giờ cache response riêng của người dùng trong cache dùng chung, hoặc phải phân biệt cache theo người dùng.
- [ ] Database trả về sai dòng :: Khi trúng cache, database còn không được truy vấn.

## Answer
Key của cache là URL, giống nhau với mọi người dùng, nên response cá nhân của một người được tái sử dụng cho tất cả. Dữ liệu cá nhân không nên vào cache dùng chung; nếu buộc phải cache, key phải chứa người dùng, và response HTTP nên được đánh dấu `private`.

## Key points
- Key cache dùng chung cho dữ liệu cá nhân
- Không cache response riêng của người dùng, hoặc phân biệt theo người dùng

## Why it matters
Một lỗi rò rỉ dữ liệu nghiêm trọng mà caching rất dễ gây ra.
