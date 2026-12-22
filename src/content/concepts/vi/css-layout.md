---
summary: Mỗi phần tử là một cái hộp gồm content, padding, border và margin. Dùng flexbox để xếp phần tử theo một chiều và grid cho cả hàng lẫn cột, bắt đầu từ màn hình nhỏ, và hiểu CSS quyết định quy tắc nào thắng.
---

# Lesson

### Box model

Từ trong ra ngoài: **content**, **padding**, **border**, **margin**. Mặc định `width` chỉ đặt cho content, nên padding và border làm phần tử to thêm. Đa số project đổi điều đó:

```css
*, *::before, *::after { box-sizing: border-box; }
```

Giờ `width: 300px` là 300 pixel đã gồm padding và border. Margin luôn nằm bên ngoài.

### `display`

- **block** (`div`, `p`): chiếm hết chiều ngang và xuống dòng mới.
- **inline** (`span`, `a`): chảy theo dòng chữ và bỏ qua `width`, `height`.
- **inline-block**: chảy theo dòng chữ nhưng nhận kích thước.
- **none**: biến mất khỏi bố cục và khỏi trình đọc màn hình. `visibility: hidden` ẩn phần tử nhưng vẫn giữ chỗ.

### Flexbox: một chiều

```css
.toolbar {
  display: flex;
  justify-content: space-between;  /* dọc theo trục chính */
  align-items: center;             /* vuông góc với trục chính */
  gap: 1rem;
}
.toolbar .search { flex: 1; }      /* chiếm phần còn lại */
```

Trục chính mặc định nằm ngang. `flex-direction: column` đổi nó thành dọc, khi đó `justify-content` và `align-items` đổi hướng cho nhau.

### Grid: hàng và cột

```css
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(16rem, 1fr));
  gap: 1rem;
}
```

Đoạn này xếp nhiều cột nhất có thể, mỗi cột tối thiểu 16rem, và chia đều phần còn lại, không cần media query. Quy tắc dễ nhớ: **flexbox cho một dãy phần tử, grid cho cả trang hoặc một gallery**. Bạn có thể lồng chúng vào nhau.

### Responsive

Viết cho màn hình nhỏ trước, rồi thêm quy tắc cho màn hình lớn:

```css
.layout { display: grid; gap: 1rem; }

@media (min-width: 48rem) {
  .layout { grid-template-columns: 16rem 1fr; }
}
```

- Trang cần có `<meta name="viewport" content="width=device-width, initial-scale=1">`, nếu không điện thoại sẽ hiện trang desktop thu nhỏ xíu.
- Dùng `rem` cho chữ và khoảng cách, để trang theo cỡ chữ người dùng đã đặt.
- Cho ảnh `max-width: 100%`.

### Position

- `relative`: dịch khỏi vị trí bình thường, và làm điểm mốc cho con có vị trí absolute.
- `absolute`: rời khỏi luồng bố cục, đặt theo tổ tiên gần nhất có position.
- `fixed`: gắn với màn hình.
- `sticky`: bình thường cho đến khi chạm một cạnh lúc cuộn, rồi đứng yên ở đó.

### Quy tắc nào thắng?

Khi hai quy tắc đặt cùng một thuộc tính, selector **cụ thể hơn** (specificity) thắng: id thắng class, class thắng tên phần tử. Nếu ngang nhau, quy tắc viết sau thắng. `style` viết trực tiếp thắng tất cả, còn `!important` thì chen lên đầu hàng, vì vậy rất khó gỡ.

# Common mistakes

- Sửa bố cục bằng `!important` thay vì tìm xem quy tắc nào đang thắng.
- Đặt chiều rộng cố định bằng pixel, gây cuộn ngang trên điện thoại.
- Dùng `position: absolute` cho bố cục mà flexbox hoặc grid giải quyết được.
- Quên `min-width: 0` trên flex item có chữ dài không chịu co lại.
- Đặt `z-index` cho phần tử không có `position`. Nó chỉ có tác dụng trên phần tử có position và trên flex item hoặc grid item.

# In practice

Khi bố cục trông sai, hãy mở DevTools của trình duyệt, chọn phần tử, đọc box model và các quy tắc bị gạch ngang. Công cụ như Tailwind viết CSS ở chỗ khác, nhưng kết quả vẫn do chính những quy tắc này quyết định.

# Question: css-flex-grid
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khi nào bạn dùng flexbox và khi nào dùng grid?

## Answer
Flexbox xếp phần tử theo một chiều, hàng hoặc cột, và kích thước nội dung ảnh hưởng đến kết quả. Tôi dùng nó cho thanh công cụ, menu, hoặc một nút cạnh ô nhập. Grid điều khiển cả hàng lẫn cột, nên tôi dùng nó cho bố cục trang và gallery thẻ, nơi mọi thứ phải thẳng hàng theo hai chiều. Với gallery responsive, tôi dùng `repeat(auto-fill, minmax(16rem, 1fr))`, số cột tự thay đổi mà không cần media query. Chúng kết hợp tốt với nhau: grid cho trang, flexbox bên trong từng thẻ.

## Key points
- Flexbox: một chiều
- Grid: hai chiều
- Có ví dụ cho từng loại
- Có thể kết hợp với nhau

## Why it matters
Một câu thực tế, cho thấy bạn tự dựng bố cục hay chỉ copy.

# Question: css-box
intent: CodeAnalysis
format: SingleChoice
difficulty: 1

## Prompt
Với `box-sizing` mặc định, phần tử này rộng bao nhiêu trên màn hình, tính từ viền này đến viền kia?

```css
.card { width: 200px; padding: 20px; border: 1px solid; margin: 10px; }
```

## Choices
- [ ] 200px :: Đó là kết quả khi dùng `box-sizing: border-box`.
- [x] 242px :: Đúng: 200 cho content, 40 cho padding hai bên và 2 cho hai viền.
- [ ] 262px :: Margin là khoảng trống quanh hộp, không thuộc về hộp.

## Answer
Mặc định `width` chỉ tính cho content, nên 200 + 20 + 20 + 1 + 1 = 242px. Margin thêm khoảng trống bên ngoài. Với `border-box`, phần tử sẽ rộng đúng 200px.

## Key points
- Mặc định là content-box
- Padding và border cộng vào cả hai bên
- Margin nằm ngoài hộp

## Why it matters
Giải thích được rất nhiều bố cục bị lệch vài pixel.

# Question: css-override
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Bạn thêm `.title { color: red; }` nhưng tiêu đề vẫn màu xanh. Bạn tìm nguyên nhân thế nào?

## Answer
Tôi chọn phần tử trong DevTools và xem bảng Styles. Nếu quy tắc của tôi không có ở đó, thì hoặc file chưa được nạp hay đang bị cache, hoặc selector không khớp, ví dụ do gõ sai tên class. Nếu nó có nhưng bị gạch ngang, một quy tắc khác đang thắng. Bảng này cho biết đó là quy tắc nào: có thể là selector cụ thể hơn như `.page h2.title`, một quy tắc ngang cấp nhưng viết sau, style viết trực tiếp, hoặc một `!important`. Khi đó tôi sửa đúng nguyên nhân bằng cách đơn giản hoá selector hoặc đổi thứ tự, thay vì tự thêm `!important`. Nếu không phải hai trường hợp trên, có thể chữ nằm trong một phần tử con tự đặt màu riêng.

## Key points
- Kiểm tra phần tử trong DevTools
- Không có trong danh sách: lỗi file hoặc selector
- Bị gạch ngang: specificity hoặc thứ tự
- Tránh dùng !important để sửa

## Why it matters
Cho thấy bạn có phương pháp thay vì thử lung tung.
