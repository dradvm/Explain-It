---
summary: Một React component là một hàm nhận props và trả về giao diện. Bạn xây màn hình bằng cách ghép các component nhỏ, truyền nội dung qua children thay vì thêm prop cấu hình, và giữ mỗi component tập trung vào một việc.
---

# Lesson

### Function component

```tsx
type ProductCardProps = { name: string; price: number; onAdd: () => void };

function ProductCard({ name, price, onAdd }: ProductCardProps) {
  return (
    <article className="card">
      <h3>{name}</h3>
      <p>{price.toLocaleString('vi-VN')} ₫</p>
      <button onClick={onAdd}>Add to cart</button>
    </article>
  );
}
```

Props là đầu vào **chỉ đọc**. Component không được sửa props của mình; với cùng props và state, nó phải trả về cùng một giao diện (render là thuần).

### Ghép bằng `children`

Thay vì một component với rất nhiều tuỳ chọn, hãy nhận nội dung từ bên ngoài:

```tsx
function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}

<Card title="Shipping address">
  <AddressForm />
</Card>
```

`Card` không cần biết bên trong có gì. Bạn cũng có thể truyền element qua các prop khác, gọi là slot: `<Layout sidebar={<Filters />} main={<Results />} />`.

### Bùng nổ props

Dấu hiệu một component làm quá nhiều: `<Modal showHeader showFooter footerAlign="right" confirmText="..." cancelText="..." hideClose ... />`. Tách nó thành các phần ghép được (`<Modal><Modal.Header/>...</Modal>` hoặc children) thường đơn giản hơn.

### Tách component

Tách khi một phần có trách nhiệm riêng, được tái sử dụng, hoặc có state riêng. Đừng tách mỗi ba dòng: tầng gián tiếp cũng có cái giá của nó.

### Presentational và container

Một thói quen hữu ích: một số component chỉ hiển thị dữ liệu từ props (dễ tái sử dụng và test), còn số khác lấy dữ liệu, quản lý state và truyền xuống. Hook làm sự phân chia này bớt cứng nhắc, nhưng tách logic dữ liệu khỏi phần hiển thị vẫn có ích.

### Định nghĩa component bên trong component

```tsx
function Page() {
  function Row() { ... }   // một kiểu component mới ở mỗi lần render
  return <Row />;
}
```

`Row` là một hàm mới ở mỗi lần render, nên React unmount rồi mount lại nó, làm mất state và focus. Hãy định nghĩa component ở cấp ngoài cùng.

# Common mistakes

- Sửa props.
- Component khổng lồ với hàng chục prop boolean.
- Định nghĩa component bên trong component khác.
- Tách thành các component tí hon không có lý do.
- Lặp lại markup thay vì ghép một layout dùng chung.

# In practice

Design system được xây từ các mảnh ghép được: `Card`, `Stack`, `Dialog`, `Field`. Người review thích một component nhận `children` hơn một component có mười cờ.

# Question: cmp-compose
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Component `Modal` của đồng nghiệp đã phình lên 15 props: `title`, `showFooter`, `confirmText`, `cancelText`, `onConfirm`, `hideCloseButton`, `size`, `bodyText`, `showIcon`, và nhiều nữa. Mỗi màn hình mới lại thêm một prop. Bạn sẽ đề xuất gì?

## Answer
Component đang được cấu hình bằng cờ cho mọi biến thể, nên nó cứ lớn dần và mỗi trường hợp sử dụng mới lại phải sửa nó. Tôi sẽ làm nó có thể ghép được: `Modal` chỉ lo lớp phủ, giữ focus, phím Escape và hành vi đóng, rồi render `children`. Nội dung được truyền vào, hoặc dưới dạng JSX tự do, hoặc bằng các phần nhỏ như `Modal.Header`, `Modal.Body` và `Modal.Footer` để màn hình kết hợp tuỳ ý. Hộp thoại xác nhận trở thành một component nhỏ ghép từ các phần đó. Mỗi màn hình tự kiểm soát nội dung của mình, phần lõi ổn định và nhỏ gọn, và ít props hơn nghĩa là ít tổ hợp phải test hơn.

## Key points
- Quá nhiều prop cấu hình là dấu hiệu xấu
- Phần lõi lo hành vi và accessibility
- Nội dung truyền qua children hoặc slot
- Các biến thể cụ thể được xây bằng cách ghép

## Why it matters
Cho thấy tư duy thiết kế component, không chỉ cú pháp.

# Question: cmp-nested
intent: Debugging
format: SingleChoice
difficulty: 3

## Prompt
Bên trong `SearchPage`, một lập trình viên định nghĩa `function SearchInput() { ... }` và render `<SearchInput />`. Ô input mất focus sau mỗi lần gõ phím. Vì sao?

## Choices
- [ ] Ô input thiếu `key` :: Key dành cho phần tử trong danh sách.
- [x] `SearchInput` được định nghĩa lại ở mỗi lần render của `SearchPage`, nên React thấy một kiểu component mới và mount lại ô input :: Hãy chuyển định nghĩa component ra ngoài `SearchPage`.
- [ ] `onChange` quá chậm :: Tốc độ không gây ra việc mount lại.

## Answer
Mỗi lần render tạo ra một hàm `SearchInput` mới. React so sánh kiểu component theo tham chiếu, thấy kiểu khác, unmount ô input cũ và mount ô mới, làm mất focus và state. Hãy định nghĩa component ở cấp module.

## Key points
- Component định nghĩa trong lúc render là kiểu mới mỗi lần
- Mount lại làm mất state và focus

## Why it matters
Một lỗi khó hiểu giúp kiểm tra bạn có hiểu reconciliation không.
