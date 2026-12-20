---
summary: Phần lớn state nên ở cục bộ hoặc được đưa lên component cha chung gần nhất. Dữ liệu từ server thuộc về một bộ đệm data-fetching như TanStack Query, state của URL thuộc về router, và chỉ state phía client thực sự toàn cục, như người dùng đã đăng nhập hay giỏ hàng, mới cần context hoặc store như Zustand hay Redux Toolkit.
---

# Lesson

"Nên dùng thư viện quản lý state nào?" thường có một câu hỏi tốt hơn để hỏi trước: **đây là loại state gì?**

| Loại | Ví dụ | Nơi lưu |
|---|---|---|
| State giao diện cục bộ | Dropdown có đang mở không, chữ trong ô nhập | `useState` trong component |
| Dùng chung bởi các component gần nhau | Tab đang chọn mà các component anh em dùng | Đưa lên component cha chung |
| Server state | Sản phẩm, đơn hàng, hồ sơ người dùng từ API | Bộ đệm server state: TanStack Query, SWR, RTK Query |
| State của URL | Trang hiện tại, bộ lọc, từ khoá tìm kiếm, ID đang chọn | URL, thông qua router |
| State của form | Giá trị các trường, lỗi, đã chạm vào chưa | State cục bộ hoặc thư viện form (React Hook Form) |
| State client toàn cục | Người dùng đã đăng nhập, theme, giỏ hàng, feature flag | Context, hoặc store (Zustand, Redux Toolkit) |

### Server state khác biệt

Dữ liệu từ API là một **bản sao** của thứ nằm trên server. Nó cần trạng thái đang tải và lỗi, bộ đệm, loại bỏ request trùng, tải lại khi cũ, và vô hiệu hoá sau khi thay đổi dữ liệu. Đặt nó trong Redux hay context nghĩa là phải tự viết tất cả những thứ đó. Thư viện server state làm thay bạn, và chúng thu nhỏ "state toàn cục" đi rất nhiều.

### Context

Phù hợp với các giá trị ít thay đổi và được đọc ở nhiều nơi (theme, người dùng hiện tại, ngôn ngữ). Mọi nơi dùng đều render lại khi giá trị thay đổi, nên một object lớn, thay đổi thường xuyên trong một context sẽ gây ra rất nhiều lần render. Hãy tách context hoặc dùng store.

### Store

- **Zustand**: API nhỏ gọn, component subscribe từng phần bằng selector, nên chỉ render lại khi phần của nó thay đổi.
- **Redux Toolkit**: reducer, action và time travel trong DevTools; có cấu trúc chặt hơn, giúp ích cho team lớn và logic client phức tạp.

### Nguyên tắc

- Giữ state **gần** nơi sử dụng nhất có thể.
- Giữ **một nguồn sự thật duy nhất**; đừng sao chép props hay dữ liệu server vào state khác.
- Lưu tối thiểu và **suy ra** phần còn lại trong lúc render (tổng tiền, danh sách đã lọc).
- Đặt state hiển thị có thể chia sẻ (bộ lọc, số trang) vào URL để tải lại trang và chia sẻ link vẫn hoạt động.

# Common mistakes

- Đặt mọi thứ, kể cả dữ liệu server, vào một store toàn cục.
- Một context khổng lồ khiến cả ứng dụng render lại.
- Sao chép dữ liệu server vào state cục bộ rồi để nó bị cũ.
- Chỉ giữ bộ lọc trong state, nên tải lại trang hay chia sẻ link sẽ mất chúng.
- Thêm thư viện state trước khi có nhu cầu.

# In practice

Một ứng dụng React hiện đại thường gồm: state cục bộ, TanStack Query cho dữ liệu API, router cho state của URL, và một context nhỏ hoặc store Zustand cho người dùng và giỏ hàng. Người phỏng vấn thích nghe bạn tách server state khỏi client state.

# Question: gsm-choose
intent: Design
format: OpenEnded
difficulty: 3

## Prompt
Một team muốn thêm Redux vào ứng dụng thương mại điện tử vì "prop drilling ngày càng tệ". State gồm danh sách sản phẩm từ API, giỏ hàng, người dùng đã đăng nhập, bộ lọc danh mục và cờ menu mobile có đang mở không. Bạn sẽ tổ chức thế nào?

## Answer
Trước hết tôi phân loại state. Danh sách sản phẩm là server state, nên tôi dùng thư viện data-fetching như TanStack Query, lo bộ đệm, trạng thái tải và lỗi, và tải lại, thay vì lưu chúng trong Redux. Bộ lọc danh mục và phân trang thuộc về query string của URL để tải lại trang, nút quay lại và chia sẻ link đều hoạt động. Cờ menu mobile là state giao diện cục bộ trong component header. Người dùng đã đăng nhập và giỏ hàng mới thực sự là state client toàn cục; một context nhỏ kèm reducer, hoặc một store nhẹ như Zustand, là đủ, và giỏ hàng có thể đồng bộ với server. Khi đã đưa dữ liệu server và state URL ra ngoài, phần state toàn cục còn lại rất nhỏ và có thể không cần Redux, dù Redux Toolkit vẫn hợp lý nếu team muốn cấu trúc và DevTools của nó.

## Key points
- Phân loại state trước
- Server state trong bộ đệm query
- Bộ lọc trong URL
- Cờ giao diện ở cục bộ
- Store nhỏ hoặc context cho người dùng và giỏ hàng

## Why it matters
Cho thấy khả năng đánh giá kiến trúc thay vì sở thích thư viện.

# Question: gsm-context
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một ứng dụng giữ `{ user, theme, cart, notifications }` trong một context. Mỗi khi có thông báo mới, cả trang render lại và có cảm giác chậm. Cải thiện trực tiếp nhất là gì?

## Choices
- [ ] Bọc provider trong `React.memo` :: Giá trị của provider vẫn thay đổi.
- [x] Tách context theo từng mối quan tâm, hoặc chuyển dữ liệu thay đổi nhanh sang store có selector, để component chỉ render lại vì dữ liệu nó đọc :: Mọi nơi dùng một context đều render lại khi giá trị của nó thay đổi.
- [ ] Chuyển mọi component sang class component :: Class có cùng hành vi với context.

## Answer
Mọi nơi dùng một context đều render lại khi giá trị của nó thay đổi. Tách context hoặc dùng store có selector giới hạn việc render lại ở những component dùng dữ liệu đã thay đổi.

## Key points
- Mọi nơi dùng đều render lại khi giá trị thay đổi
- Tách context hoặc dùng store có selector

## Why it matters
Một vấn đề mở rộng thực tế khi dùng context.
