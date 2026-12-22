---
summary: Phần lớn tấn công web thành công vì server tin thứ không nên tin, như id trên URL, đoạn chữ người dùng nhập, hoặc cookie do trình duyệt tự gửi. Hãy kiểm tra mọi request ở server, coi đầu vào là dữ liệu, và cấp quyền ít nhất có thể.
---

# Lesson

Một quy tắc giải thích gần hết bài này: **đừng bao giờ tin client**. Người dùng sửa được URL, body của request, header và toàn bộ JavaScript trong trình duyệt của họ.

### Những lỗi cần biết

| Lỗi | Sai lầm | Cách phòng chính |
|---|---|---|
| Kiểm soát truy cập hỏng | Không kiểm tra dữ liệu đó *của ai* | Kiểm tra chủ sở hữu ở server |
| XSS | Hiển thị chữ của người dùng dưới dạng HTML | Escape đầu ra, tránh HTML thô |
| CSRF | Tin cookie do trình duyệt tự gửi | Cookie `SameSite`, anti-forgery token |
| SQL injection | Nối đầu vào vào câu truy vấn | Tham số |
| Lộ bí mật | Để key trong code hoặc front end | Biến môi trường, đổi key |

### Kiểm soát truy cập hỏng (broken access control)

Lỗi này đứng đầu OWASP Top 10, một danh sách rủi ro bảo mật web nổi tiếng. Người dùng đã đăng nhập, nhưng đọc được thứ thuộc về người khác:

```csharp
[Authorize]
[HttpGet("{id}")]
public async Task<IActionResult> Get(int id)
{
    // Sai: ai đăng nhập cũng đọc được mọi đơn hàng bằng cách đổi con số
    // var order = await _db.Orders.FindAsync(id);

    var userId = User.FindFirstValue(ClaimTypes.NameIdentifier);
    var order = await _db.Orders.SingleOrDefaultAsync(o => o.Id == id && o.UserId == userId);
    return order is null ? NotFound() : Ok(order);
}
```

Dạng này gọi là **IDOR** (insecure direct object reference). Trả về 404 còn giúp không tiết lộ cho kẻ tấn công rằng đơn hàng có tồn tại. Ẩn một cái nút trong React không bảo vệ được gì, vì có thể gọi thẳng API.

### XSS: cross-site scripting

Kẻ tấn công lưu một đoạn như `<img src=x onerror="...">` vào bình luận. Nếu trang của bạn hiển thị nó dưới dạng HTML, script sẽ chạy trong trình duyệt của **mọi người xem**, với quyền của họ.

- React escape các giá trị trong `{comment}`, nên chúng hiện ra như chữ thường.
- `dangerouslySetInnerHTML` tắt lớp bảo vệ đó. Nếu buộc phải hiển thị văn bản có định dạng, hãy làm sạch nó bằng thư viện như DOMPurify.
- Header **Content Security Policy** giới hạn những script được phép chạy. Nó là lớp thứ hai, không phải thứ thay thế.
- Script không đọc được cookie `HttpOnly`, nhưng vẫn gửi được request với tư cách người dùng.

### CSRF: cross-site request forgery

Bạn đang đăng nhập `shop.com`. Một trang khác chứa một form ẩn gửi POST đến `shop.com/account/email`. Trình duyệt tự thêm cookie của bạn, nên request trông như thật.

- `SameSite=Lax` không cho gửi cookie trong các request POST từ trang khác.
- **Anti-forgery token** là một giá trị mà trang kia không thể biết.
- Đừng bao giờ thay đổi dữ liệu bằng `GET`.
- API chỉ dùng header `Authorization` thì không bị CSRF, vì trình duyệt không bao giờ tự thêm header đó.

CORS không phải cách chống CSRF. Nó kiểm soát ai được **đọc** response, còn một form POST đơn giản vẫn được gửi đi.

### Upload, thông báo lỗi và thư viện

- **Upload**: giới hạn dung lượng và loại file, tự đặt tên file, và lưu file ngoài thư mục web.
- **Thông báo lỗi**: hiển thị một câu chung chung, còn stack trace giữ trong log.
- **Thư viện**: chạy `npm audit` và `dotnet list package --vulnerable`, hoặc để một bot như Dependabot làm.
- **Đăng nhập**: giới hạn số lần thử, và dùng cùng một thông báo khi sai email và khi sai mật khẩu.

# Common mistakes

- Chỉ kiểm tra dữ liệu ở front end.
- Dùng `[Authorize]` mà quên kiểm tra chủ sở hữu.
- Lấy user id hoặc giá tiền từ body của request.
- Tin rằng HTTPS hoặc JWT ngăn được XSS hay lỗi kiểm soát truy cập.
- Tự nghĩ ra cách mã hoá hoặc băm mật khẩu riêng.

# In practice

Với mỗi endpoint, hãy hỏi ba câu: ai được gọi, dữ liệu này của ai, và nếu đầu vào có ác ý thì sao? Hỏi như vậy khi review code tìm ra nhiều lỗi hơn mọi công cụ.

# Question: wsec-xss-csrf
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
XSS và CSRF khác nhau thế nào, và bạn phòng chống từng loại ra sao?

## Answer
Với XSS, script của kẻ tấn công chạy bên trong trang của tôi, thường vì tôi hiển thị đầu vào của người dùng dưới dạng HTML. Nó làm được mọi thứ người dùng làm được trên trang. Tôi phòng bằng cách escape đầu ra, điều React làm sẵn, tránh `dangerouslySetInnerHTML` hoặc làm sạch HTML trước, và thêm Content Security Policy làm lớp thứ hai. Với CSRF, kẻ tấn công không chạy code nào trên trang của tôi. Một trang khác khiến trình duyệt của người dùng gửi request đến trang của tôi, và trình duyệt tự thêm cookie đăng nhập. Tôi phòng bằng cookie `SameSite` và anti-forgery token, và không bao giờ thay đổi dữ liệu bằng GET. API chỉ dùng header `Authorization` thì không bị CSRF. XSS nghiêm trọng hơn, vì script nằm ngay trên trang của tôi đọc được cả anti-forgery token.

## Key points
- XSS: code của kẻ tấn công chạy trong trang của tôi
- CSRF: trình duyệt của người dùng gửi một request họ không chủ ý
- Chống XSS: escape hoặc làm sạch đầu ra, CSP
- Chống CSRF: SameSite, anti-forgery token, không thay đổi dữ liệu bằng GET
- XSS vô hiệu hoá được lớp chống CSRF

## Mistakes
- Nói rằng CORS ngăn được CSRF

## Why it matters
Câu hỏi bảo mật web phổ biến nhất, và hai lỗi này hay bị nhầm với nhau.

# Question: wsec-idor
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Đoạn này có vấn đề bảo mật gì, và bạn sửa thế nào?

```csharp
[Authorize]
[HttpGet("invoices/{id}")]
public async Task<IActionResult> Get(int id)
{
    var invoice = await _db.Invoices.FindAsync(id);
    return invoice is null ? NotFound() : Ok(invoice);
}
```

## Answer
`[Authorize]` chỉ kiểm tra rằng có người đã đăng nhập, không kiểm tra hoá đơn đó có phải của họ không. Người dùng nào cũng đổi được con số trên URL và đọc hoá đơn của người khác. Đây là lỗi kiểm soát truy cập, thường gọi là IDOR. Tôi sẽ lấy user id từ token hoặc cookie đã xác thực, không lấy từ request, và đưa vào truy vấn: `SingleOrDefaultAsync(i => i.Id == id && i.UserId == userId)`. Nếu không tìm thấy, tôi trả về 404 để không tiết lộ hoá đơn có tồn tại hay không. Nhân viên được xem tất cả thì cần một role hoặc policy riêng. Id ngẫu nhiên như GUID làm việc đoán khó hơn, nhưng không thay được bước kiểm tra. Tôi cũng sẽ thêm integration test trong đó user A xin hoá đơn của user B, và trả về DTO thay vì entity để không lộ các trường nội bộ.

## Key points
- Đã đăng nhập không có nghĩa là được phép
- Lọc theo chủ sở hữu lấy từ token
- Trả về 404
- Id khó đoán không phải là cách phòng thủ
- Có test với hai người dùng

## Why it matters
Một lỗ hổng rất hay gặp ngoài thực tế, mà nhìn vào thì như code hoàn toàn bình thường.

# Question: wsec-price
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
Trang thanh toán gửi `{ "productId": 7, "quantity": 1, "price": 450000 }` đến API, và API tạo đơn hàng với giá đó. Cách sửa đúng là gì?

## Choices
- [ ] Ẩn trường giá trong form HTML :: Người dùng vẫn thấy và sửa được request trong DevTools.
- [ ] Kiểm tra trong React rằng giá không bị thay đổi :: Code trong trình duyệt nằm trong tay người dùng, kể cả đoạn kiểm tra đó.
- [x] Chỉ gửi sản phẩm và số lượng, còn giá thì server đọc từ database :: Đúng. Server quyết định mọi thứ quan trọng.

## Answer
Mọi thứ trình duyệt gửi lên đều có thể bị sửa. Client được nói người dùng *muốn gì*, còn server phải tự quyết định giá, giảm giá, user id và quyền từ dữ liệu của mình. Số lượng cũng cần kiểm tra: nó phải là số dương.

## Key points
- Client sửa được mọi request
- Server tự tra giá
- Kiểm tra phần còn lại, như số lượng

## Why it matters
Một trường hợp đơn giản của quy tắc đứng sau phần lớn bảo mật web.
