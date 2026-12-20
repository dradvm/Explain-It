---
summary: Client-side rendering gửi một khung HTML trống và dựng trang bằng JavaScript trong trình duyệt; server-side rendering và static generation gửi HTML dựng sẵn, rồi hydrate nó. Lựa chọn này ảnh hưởng đến tốc độ tải lần đầu, SEO, chi phí server và độ phức tạp.
---

# Lesson

### Client-side rendering (CSR)

Server trả về một `index.html` tối giản kèm script. Trình duyệt tải JavaScript, chạy React, lấy dữ liệu, rồi render. Một single-page app bằng Vite hoạt động theo cách này.

- **Ưu điểm**: host tĩnh đơn giản (GitHub Pages, CDN), điều hướng nhanh sau lần tải đầu, không cần chạy server.
- **Nhược điểm**: màn hình trắng hoặc đang tải cho đến khi JS tải và chạy xong; chậm hơn trên điện thoại và mạng yếu; công cụ tìm kiếm và bản xem trước link có thể thấy rất ít nội dung.

### Server-side rendering (SSR)

Server chạy React cho mỗi request và trả về HTML đầy đủ. Trình duyệt hiển thị nội dung ngay, rồi React **hydrate**: gắn event handler vào HTML có sẵn để nó trở nên tương tác được.

- **Ưu điểm**: nội dung hiện nhanh, tốt cho SEO và bản xem trước trên mạng xã hội, dữ liệu có thể lấy gần database.
- **Nhược điểm**: cần server (chi phí, mở rộng), phức tạp hơn; trang trông như đã sẵn sàng trước khi thực sự tương tác được.

### Static site generation (SSG)

HTML được sinh ra **lúc build** cho từng trang và phục vụ từ CDN. Nhanh và rẻ, lý tưởng cho nội dung ít thay đổi (tài liệu, blog, trang marketing). Incremental regeneration có thể làm mới trang theo định kỳ.

### Framework

Next.js, Remix/React Router ở framework mode và Astro kết hợp các cách này theo từng route. **React Server Components** chỉ chạy ở server, gửi kết quả đã render mà không kèm JavaScript của chúng, giúp giảm kích thước bundle.

### Hydration mismatch

Nếu HTML render ở server khác với lần render đầu ở client, React cảnh báo và có thể render lại. Nguyên nhân thường gặp: `Date.now()`, `Math.random()`, đọc `window` hoặc `localStorage` trong lúc render. Hãy đọc các giá trị chỉ có ở trình duyệt trong effect.

### Lựa chọn

| Nhu cầu | Phù hợp |
|---|---|
| Dashboard nội bộ sau đăng nhập | CSR |
| Trang marketing công khai, blog, tài liệu | SSG |
| Trang sản phẩm thương mại điện tử cần SEO và dữ liệu mới | SSR hoặc SSG có revalidation |
| Host tĩnh không có server | CSR hoặc SSG |

# Common mistakes

- Nói rằng ứng dụng CSR không bao giờ được index (Google có render JS, nhưng chậm hơn và kém tin cậy hơn; các crawler khác có thể không).
- Truy cập `window` trong lúc render ở code SSR.
- Chọn SSR cho ứng dụng sau đăng nhập không có nhu cầu SEO.
- Nhầm lẫn SSR với SSG.
- Quên rằng trang chưa tương tác được cho đến khi hydration xong.

# In practice

Người phỏng vấn hỏi điều này để xem bạn có hiểu code chạy ở đâu không. Hãy nói về các đánh đổi: tải lần đầu, SEO, chi phí host, độ phức tạp, và việc framework cho phép kết hợp các cách theo từng trang.

# Question: ssr-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
So sánh client-side rendering và server-side rendering. Với một danh mục sản phẩm công khai cần SEO tốt, bạn sẽ chọn cách nào?

## Answer
Với client-side rendering, server gửi một file HTML gần như trống và trình duyệt tải, chạy JavaScript để lấy dữ liệu và dựng trang. Nó dễ host tĩnh và điều hướng nhanh sau lần tải đầu, nhưng nội dung có ý nghĩa đầu tiên xuất hiện chậm hơn, nhất là trên thiết bị yếu, và crawler cùng bản xem trước link có thể thấy rất ít nội dung. Với server-side rendering, server render HTML cho mỗi request nên nội dung hiện ngay và dễ được index, rồi React hydrate để trang tương tác được; nó cần một server đang chạy và phức tạp hơn. Với danh mục công khai cần SEO, tôi dùng SSR hoặc static generation có revalidation định kỳ, ví dụ với Next.js, để trang sản phẩm có HTML đầy đủ, trong khi các phần tương tác nhiều như giỏ hàng vẫn có thể chạy ở client.

## Key points
- CSR: khung trống, JS dựng trang, host đơn giản
- SSR: HTML theo từng request, rồi hydration
- Đánh đổi: tải lần đầu, SEO, chi phí server, độ phức tạp
- Danh mục cần SEO: SSR hoặc SSG có revalidation

## Why it matters
Một câu hỏi kiến trúc phổ biến cho vị trí frontend.

# Question: ssr-hydration
intent: Debugging
format: SingleChoice
difficulty: 3

## Prompt
Trong một trang Next.js, một component render `Last updated: {new Date().toLocaleTimeString()}`. Console hiện cảnh báo hydration mismatch. Vì sao?

## Choices
- [ ] Không thể render ngày tháng trong React :: Có thể, dưới dạng string.
- [x] Thời gian render ở server khác với thời gian render ở lần render đầu phía client, nên HTML không khớp :: Hãy render các giá trị phụ thuộc thời gian hoặc chỉ có ở trình duyệt sau khi mount, trong effect.
- [ ] Component thiếu key :: Key dành cho danh sách.

## Answer
Hydration yêu cầu lần render đầu ở client cho ra cùng output với HTML từ server. Thời gian, giá trị ngẫu nhiên và API chỉ có ở trình duyệt khác nhau giữa hai bên. Hãy đặt các giá trị đó trong effect sau khi hydrate, hoặc truyền chúng từ server.

## Key points
- Lần render đầu ở client phải khớp HTML từ server
- Giá trị phụ thuộc thời gian gây mismatch

## Why it matters
Một vấn đề thực tế trong các framework SSR.
