---
summary: Tăng tốc React bằng cách đo trước bằng Profiler, rồi sửa đúng nguyên nhân thật: state đặt quá cao, việc tốn kém trong lúc render, props không ổn định truyền cho component con đã memo, danh sách khổng lồ, hoặc quá nhiều JavaScript khi tải trang. Phần lớn ứng dụng chỉ cần rất ít tối ưu.
---

# Lesson

### 1. Đo đạc

Dùng **React DevTools Profiler** để xem component nào render, bao nhiêu lần và mất bao lâu, và dùng tab Performance của trình duyệt cùng Lighthouse cho thời gian tải. Đoán mò sẽ dẫn tới memo sai chỗ.

### 2. Nguyên nhân thường gặp và cách sửa

**State đặt quá cao.** Gõ vào ô tìm kiếm làm cả trang render lại vì state từ khoá nằm ở trên cùng. Hãy chuyển state **xuống** component dùng nó, hoặc truyền các component anh em tốn kém qua `children` để chúng không bị tạo lại:

```tsx
function Page() {
  return <SearchArea><ExpensiveDashboard /></SearchArea>;   // element dashboard chỉ được Page tạo một lần
}
```

**Việc tốn kém trong render.** Lọc hoặc sắp xếp hàng nghìn phần tử ở mỗi lần gõ phím: dùng `useMemo`, hoặc làm ở server.

**Props không ổn định cho component con đã memo.** `memo` + `useCallback`/`useMemo` cho props, như trong bài về memo.

**Danh sách khổng lồ.** Render 5.000 dòng tạo ra 5.000 node DOM. Hãy phân trang, hoặc **ảo hoá (virtualise)** (TanStack Virtual, react-window) để chỉ những dòng nhìn thấy mới tồn tại.

**Cập nhật khẩn cấp và không khẩn cấp.** `useDeferredValue(query)` hoặc `startTransition` giúp việc gõ phím vẫn mượt trong khi danh sách kết quả nặng được cập nhật chậm hơn một chút.

**Bundle lớn.** Lazy-load các route và component nặng (`React.lazy` + `Suspense`), bỏ thư viện không dùng, chỉ import thứ cần, và kiểm tra kích thước bundle.

**Hình ảnh.** Đúng kích thước, định dạng hiện đại, `loading="lazy"` cho ảnh bên dưới màn hình đầu, và khai báo width/height để tránh nhảy layout.

### 3. Key và danh tính

`key` ổn định giúp React tái sử dụng node DOM trong danh sách. Dùng index làm key cho danh sách bị sắp xếp lại gây thêm việc và lỗi.

### 4. Bản build production

Chế độ development chậm hơn nhiều (thêm kiểm tra, Strict Mode render hai lần). Luôn đo hiệu năng trên bản build production.

### Điều không nên làm

Bọc mọi component trong `memo` và mọi hàm trong `useCallback` làm tăng độ phức tạp và chi phí so sánh; React Compiler, nếu được dùng, tự động xử lý phần lớn việc này.

# Common mistakes

- Tối ưu mà không đo đạc.
- Đo ở chế độ development.
- State toàn cục khiến mọi thứ render lại mỗi khi thay đổi.
- Render hàng nghìn dòng thay vì phân trang hoặc ảo hoá.
- Đóng gói một bundle khổng lồ cho mọi trang.

# In practice

Những cải thiện thực tế điển hình: chuyển state xuống dưới, phân trang hoặc ảo hoá một bảng lớn, tách code theo route, và sửa một context thay đổi quá thường xuyên. Người phỏng vấn muốn nghe một quy trình (đo, tìm nguyên nhân, sửa, kiểm chứng), không phải một danh sách hook.

# Question: rp-process
intent: Scenario
format: OpenEnded
difficulty: 3

## Prompt
Người dùng nói gõ vào ô lọc trên trang sản phẩm có 3.000 sản phẩm bị giật. Bạn điều tra và sửa thế nào?

## Answer
Trước hết tôi tái hiện trên bản build production và ghi lại bằng React DevTools Profiler trong lúc gõ, để xem component nào render ở mỗi lần gõ phím và mất bao lâu. Nguyên nhân khả dĩ là state bộ lọc nằm ở cấp cao, nên cả trang kể cả 3.000 dòng đều render lại ở mỗi lần gõ, và việc lọc rồi render hàng nghìn dòng DOM rất tốn kém. Cách sửa tuỳ theo kết quả: giữ state của ô nhập ở cục bộ và truyền giá trị đã debounce hoặc trì hoãn (`useDeferredValue`) cho danh sách để việc gõ vẫn mượt; memo mảng đã lọc bằng `useMemo`; memo component dòng với props ổn định; và chỉ render những dòng nhìn thấy bằng ảo hoá hoặc phân trang, lý tưởng là lọc ở server với dữ liệu lớn. Sau đó tôi profile lại để xác nhận đã cải thiện.

## Key points
- Tái hiện và profile trên bản build production
- Xác định cái gì render lại và vì sao
- Chuyển state xuống, trì hoãn hoặc debounce
- useMemo và memo các dòng
- Ảo hoá hoặc phân trang; kiểm chứng lại

## Why it matters
Cho thấy cách tiếp cận có phương pháp với hiệu năng.

# Question: rp-virtual
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Một trình xem log phải hiển thị 50.000 dòng trong một khung cuộn, và việc cuộn rất chậm. Cách nào giúp ích nhất?

## Choices
- [ ] Bọc component mỗi dòng trong `React.memo` :: Cả 50.000 node DOM vẫn tồn tại.
- [x] Ảo hoá danh sách để chỉ render những dòng nhìn thấy trong khung (cộng một vùng đệm nhỏ) :: Kích thước DOM vẫn nhỏ dù có bao nhiêu dòng.
- [ ] Dùng index làm key :: Key không làm giảm số node.

## Answer
Ảo hoá chỉ render những dòng nhìn thấy và tái sử dụng chúng khi cuộn, giữ DOM nhỏ gọn. Các thư viện như TanStack Virtual hay react-window làm việc này.

## Key points
- Kích thước DOM là điểm nghẽn
- Ảo hoá chỉ render những dòng nhìn thấy

## Why it matters
Một kỹ thuật tiêu chuẩn với tập dữ liệu lớn.
