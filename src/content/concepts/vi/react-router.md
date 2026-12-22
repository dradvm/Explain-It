---
summary: Router phía client ánh xạ URL tới component mà không tải lại cả trang, bằng History API. React Router cung cấp route, layout lồng nhau, link, tham số URL và search param; host tĩnh cần fallback về index.html hoặc dùng hash routing.
---

# Lesson

Trong single-page app, trình duyệt chỉ tải một trang HTML. Router đọc URL, render các component tương ứng, và cập nhật URL bằng **History API** (`pushState`) khi người dùng chuyển trang, mà không xin server một trang mới.

### Route

```tsx
const router = createBrowserRouter([
  {
    path: '/',
    element: <AppLayout />,            // header, nav, <Outlet />
    errorElement: <ErrorPage />,
    children: [
      { index: true, element: <Home /> },
      { path: 'products', element: <ProductList /> },
      { path: 'products/:productId', element: <ProductDetail /> },
      { path: 'account', element: <RequireAuth><Account /></RequireAuth> },
      { path: '*', element: <NotFound /> },
    ],
  },
]);

createRoot(root).render(<RouterProvider router={router} />);
```

`AppLayout` render `<Outlet />` ở chỗ các route con xuất hiện, nên layout giữ nguyên trong khi trang thay đổi.

### Điều hướng và đọc URL

```tsx
<Link to={`/products/${p.id}`}>{p.name}</Link>            // không dùng <a href>, vì nó tải lại trang
<NavLink to="/account">Account</NavLink>                    // thêm trạng thái đang được chọn

const { productId } = useParams();                          // lấy từ đường dẫn, luôn là string
const [params, setParams] = useSearchParams();              // ?category=shoes&page=2
const navigate = useNavigate();                             // navigate('/checkout') sau một hành động
```

Đặt bộ lọc, sắp xếp và phân trang vào **search param**: tải lại trang, nút tiến/lùi và link chia sẻ đều giữ được chúng.

### Route được bảo vệ

Một component bọc kiểm tra đăng nhập và chuyển hướng: `if (!user) return <Navigate to="/login" replace state={{ from: location }} />`. Đây chỉ là **trải nghiệm người dùng (UX)**: API vẫn phải kiểm tra quyền ở mọi request, vì code phía client có thể bị vượt qua.

### Deploy một SPA

Tải lại trang ở `/products/42` sẽ hỏi **server** đường dẫn đó. Host tĩnh không biết đường dẫn này sẽ trả về 404. Cách sửa: cấu hình fallback về `index.html` (rewrite trong `vercel.json` trên Vercel), hoặc dùng **hash routing** (`/#/products/42`), thứ GitHub Pages xử lý được mà không cần cấu hình.

### Code splitting

Lazy-load component của route (`React.lazy` hoặc tuỳ chọn `lazy` của route) để người dùng chỉ tải code của những trang họ ghé thăm.

# Common mistakes

- Dùng `<a href>` cho link nội bộ, tải lại toàn bộ ứng dụng.
- Quên rằng giá trị của `useParams` là string (hoặc undefined).
- Chỉ giữ bộ lọc trong state của component.
- Coi route guard phía client là bảo mật.
- Lỗi 404 khi tải lại vì host không có fallback.

# In practice

Hầu như ứng dụng React nào cũng dùng router. Người phỏng vấn hỏi định tuyến SPA hoạt động thế nào mà không tải lại, cách đọc tham số, cách bảo vệ route, và vì sao tải lại trang có thể bị 404 ở production.

# Question: rr-refresh
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Một ứng dụng React hoạt động khi điều hướng bằng link, nhưng sau khi deploy, tải lại trang ở `/orders/15` hiện trang 404 của host. Vì sao, và bạn sửa thế nào?

## Answer
Định tuyến phía client thay đổi URL bằng History API mà không liên hệ server, nên link hoạt động. Nhưng khi tải lại, trình duyệt xin server đường dẫn `/orders/15`. Host tĩnh chỉ có `index.html` và các file tài nguyên, không tìm thấy file nào ở đường dẫn đó, và trả về 404 trước khi React kịp tải. Cách sửa là cấu hình host trả về `index.html` cho các đường dẫn không xác định, tức một quy tắc rewrite hoặc fallback, để ứng dụng tải lên và router render đúng trang; các đường dẫn tài nguyên thật vẫn phải được phục vụ bình thường, và ứng dụng nên render trang không-tìm-thấy của riêng nó cho các route không tồn tại. Ở nơi không thể rewrite, như GitHub Pages thuần, hash routing (`/#/orders/15`) hoạt động vì phần sau `#` không bao giờ được gửi lên server.

## Key points
- Điều hướng bằng History API không gọi tới server
- Tải lại trang xin server đường dẫn đó
- Host tĩnh không có file ở đó
- Fallback về index.html, hoặc hash routing

## Why it matters
Một vấn đề deploy phổ biến.

# Question: rr-guard
intent: Conceptual
format: SingleChoice
difficulty: 2

## Prompt
Một trang admin được bọc trong component `RequireAdmin` chuyển hướng người không phải admin. Dữ liệu admin giờ đã được bảo vệ chưa?

## Choices
- [ ] Rồi, người không phải admin không bao giờ vào được trang :: Code phía client có thể bị sửa hoặc vượt qua.
- [x] Chưa; guard chỉ cải thiện UX. Các endpoint API trả về dữ liệu admin phải kiểm tra role của người dùng ở phía server :: Ai cũng có thể gọi API trực tiếp.
- [ ] Rồi, nếu route dùng lazy loading :: Lazy loading là chuyện hiệu năng.

## Answer
Guard phía client che giao diện nhưng không thể đảm bảo bảo mật: người dùng có thể sửa JavaScript hoặc gọi API bằng công cụ như curl. Việc phân quyền phải được server thực thi ở mọi request.

## Key points
- Route guard là UX
- Server thực thi phân quyền

## Why it matters
Kết nối định tuyến frontend với bảo mật thực tế.
