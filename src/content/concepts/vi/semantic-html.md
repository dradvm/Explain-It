---
summary: Semantic HTML dùng phần tử theo đúng ý nghĩa của nó, như button, nav và label. Bạn có sẵn hỗ trợ bàn phím, trình đọc màn hình và cấu trúc tốt hơn, những thứ mà một div được tô vẽ không cho bạn.
---

# Lesson

### Phần tử có ý nghĩa riêng

```html
<!-- trông như nút, nhưng không phải nút -->
<div class="btn" onclick="save()">Lưu</div>

<!-- là nút thật -->
<button type="button" onclick="save()">Lưu</button>
```

Nút thật có thể tới được bằng phím Tab, hoạt động với Enter và Space, có thể vô hiệu hoá, và được trình đọc màn hình đọc là "Lưu, nút". Muốn `div` có đủ những thứ đó, bạn phải tự viết.

### Cấu trúc trang

| Phần tử | Dùng cho |
|---|---|
| `header`, `footer` | Phần đầu và cuối của trang hoặc của một mục |
| `nav` | Nhóm liên kết chính |
| `main` | Nội dung chính, mỗi trang một cái |
| `article` | Nội dung tự nó đã có nghĩa, như một bài viết |
| `section` | Một phần của trang có tiêu đề riêng |
| `div`, `span` | Chỉ để nhóm hoặc tạo kiểu, không có ý nghĩa |

Dùng tiêu đề `h1` đến `h6` theo thứ tự, để thể hiện cấu trúc chứ không phải để chọn cỡ chữ. Người dùng trình đọc màn hình thường nhảy từ tiêu đề này sang tiêu đề khác.

### Liên kết hay nút?

- **Liên kết** (`<a href>`): đi đến trang hoặc vị trí khác.
- **Nút**: làm một việc tại chỗ, như lưu, mở hoặc xoá.

Trong form, `button` mặc định sẽ submit. Hãy thêm `type="button"` khi không muốn vậy.

### Form

```html
<label for="email">Email</label>
<input id="email" type="email" autocomplete="email" required
       aria-describedby="email-error" />
<p id="email-error">Nhập địa chỉ dạng an@example.com.</p>
```

- `label` đặt tên cho ô nhập, và bấm vào nó sẽ đưa con trỏ vào ô.
- `placeholder` không phải là label. Nó biến mất khi người dùng gõ.
- `type` đúng giúp người dùng điện thoại có bàn phím phù hợp.

### Cơ bản về accessibility

**Accessibility** (a11y) nghĩa là mọi người dùng được trang, dù họ có nhìn rõ, nghe rõ hay dùng được chuột hay không. Những điều cơ bản:

- Mọi thứ dùng được bằng bàn phím, và luôn thấy được focus đang ở đâu.
- Ảnh có `alt`. Ảnh trang trí thì để `alt=""` rỗng.
- Chữ đủ tương phản: tối thiểu 4.5 trên 1 với chữ thường.
- Màu sắc không bao giờ là tín hiệu duy nhất. Hãy thêm chữ hoặc icon bên cạnh viền đỏ.

Thuộc tính **ARIA** bổ sung ý nghĩa khi HTML không có phần tử phù hợp. Quy tắc đầu tiên là ưu tiên phần tử HTML thật, vì ARIA chỉ thay đổi những gì được đọc lên, không thay đổi cách phần tử hoạt động.

# Common mistakes

- Làm mọi thứ bằng `div`, kể cả nút và liên kết.
- Bỏ viền focus mà không thay bằng kiểu hiển thị nào khác.
- Dùng placeholder thay cho label.
- Thêm `role="button"` vào `div` rồi quên phần bàn phím.
- Nhảy cóc cấp tiêu đề vì cấp nhỏ hơn trông đẹp hơn.

# In practice

Hãy thử trang của bạn hai phút không dùng chuột: Tab, Shift+Tab, Enter, Space, Escape. Semantic HTML còn làm test tốt hơn, vì React Testing Library tìm phần tử theo role và label, giống như người dùng.

# Question: html-semantic
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Semantic HTML là gì, và sao không làm mọi thứ bằng `div`?

## Answer
Semantic HTML là chọn phần tử theo ý nghĩa: `button` cho hành động, `a` cho điều hướng, `nav`, `main` và tiêu đề cho cấu trúc, `label` cho ô nhập. `div` không có ý nghĩa gì. Nếu tôi làm nút bằng `div`, bàn phím không tới được, Enter không có tác dụng và trình đọc màn hình không nói đó là nút. Phần tử thật cho tôi sẵn tất cả. Công cụ tìm kiếm và developer khác cũng hiểu cấu trúc tốt hơn, và test có thể tìm phần tử theo role. Tôi vẫn dùng `div` khi chỉ cần một cái hộp để dàn trang.

## Key points
- Chọn phần tử theo ý nghĩa
- Có sẵn hỗ trợ bàn phím và trình đọc màn hình
- Cấu trúc rõ hơn cho máy tìm kiếm, test và developer
- div vẫn ổn khi chỉ để dàn trang

## Why it matters
Cho thấy bạn quan tâm đến người dùng thật, không chỉ vẻ ngoài của trang.

# Question: html-icon-button
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Bạn cần một nút chỉ hiện icon thùng rác để xoá một mục. Cách nào tốt nhất?

## Choices
- [ ] `<div class="icon trash" onclick="remove()"></div>` :: Không dùng được bằng bàn phím và không có tên.
- [ ] `<a href="#" onclick="remove()"><svg /></a>` :: Liên kết dùng để đi đâu đó, và cái này cũng không có tên.
- [x] `<button type="button" aria-label="Xoá mục"><svg aria-hidden="true" /></button>` :: Đúng. Nó dùng được bằng bàn phím và có tên để đọc lên.

## Answer
Đây là một hành động nên phải là `button`. Icon không có chữ, nên `aria-label` đặt tên cho nút, còn `aria-hidden` giúp hình vẽ không bị đọc lên. `type="button"` ngăn nó submit form.

## Key points
- Hành động thì dùng button
- Icon cần có tên bằng chữ
- Ẩn hình vẽ trang trí

## Why it matters
Nút icon không có tên là một trong những lỗi accessibility phổ biến nhất.

# Question: html-check
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Bạn kiểm tra form đăng ký mình làm có accessible hay không bằng cách nào?

## Answer
Đầu tiên tôi bỏ chuột ra và điền form chỉ bằng bàn phím. Tôi xem thứ tự có hợp lý không, focus có luôn nhìn thấy không và có submit được không. Sau đó tôi kiểm tra mỗi ô có label thật, lỗi hiện bằng chữ cạnh ô và được nối bằng `aria-describedby`, và không chỉ báo bằng màu. Tôi kiểm tra độ tương phản và phóng trang lên 200%. Tiếp theo tôi chạy công cụ tự động như Lighthouse hoặc axe, và biết rằng nó chỉ tìm được một phần vấn đề. Nếu có thời gian, tôi nghe thử form một lần bằng trình đọc màn hình, ví dụ NVDA trên Windows.

## Key points
- Chỉ dùng bàn phím: thứ tự, focus nhìn thấy được, submit
- Label thật, và lỗi bằng chữ
- Độ tương phản và phóng to
- Công cụ tự động chỉ tìm được một phần

## Why it matters
Biến câu "em biết accessibility" thành các bước bạn làm được thật.
