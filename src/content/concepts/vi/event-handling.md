---
summary: Event handler trong React là các hàm được truyền qua prop như onClick, nhận một synthetic event. Hãy truyền hàm chứ đừng gọi nó; dùng preventDefault cho form; và nhớ rằng event nổi bọt lên trên, có thể chặn bằng stopPropagation.
---

# Lesson

### Truyền handler

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

Hãy truyền một **hàm**. `onClick={handleClick}` là truyền hàm; `onClick={handleClick()}` là **gọi hàm ngay trong lúc render**, khiến nó chạy ngay lập tức và, nếu nó set state, gây ra vòng lặp render vô hạn.

Để truyền tham số, bọc trong arrow function: `onClick={() => removeItem(item.id)}`.

### Object event

Handler nhận một `SyntheticEvent`, lớp bọc tương thích mọi trình duyệt với API quen thuộc (`e.target`, `e.currentTarget`, `e.preventDefault()`, `e.key`):

```tsx
function SearchForm({ onSearch }: { onSearch: (q: string) => void }) {
  const [q, setQ] = useState('');
  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();               // chặn trình duyệt submit form và tải lại cả trang
    onSearch(q.trim());
  }
  return (
    <form onSubmit={handleSubmit}>
      <input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search" />
      <button type="submit">Search</button>
    </form>
  );
}
```

Dùng `onSubmit` trên form, không phải `onClick` trên nút, để nhấn Enter cũng hoạt động.

### Nổi bọt (bubbling)

Event nổi bọt từ phần tử được click lên qua các phần tử cha:

```tsx
<li onClick={() => openProduct(p.id)}>
  {p.name}
  <button onClick={(e) => { e.stopPropagation(); removeFromCart(p.id); }}>Remove</button>
</li>
```

Không có `stopPropagation`, click Remove sẽ mở luôn sản phẩm.

### Quy ước đặt tên

Prop nhận handler bắt đầu bằng `on` (`onAdd`, `onClose`); hàm xử lý bắt đầu bằng `handle` (`handleAdd`). Component con gọi prop; component cha quyết định điều gì xảy ra.

### Accessibility

Dùng phần tử `<button>` thật cho các hành động. Một `<div onClick>` không thể focus bằng bàn phím, không kích hoạt bằng Enter/Space, và không được trình đọc màn hình đọc là nút.

# Common mistakes

- `onClick={handleClick()}` gọi hàm ngay trong lúc render.
- Quên `preventDefault` khi submit form, khiến trang tải lại.
- Dùng `onClick` trên nút submit thay vì `onSubmit` trên form.
- Dùng `div` click được thay vì nút.
- Lồng các phần tử click được mà không chặn nổi bọt.

# In practice

Mọi component tương tác đều xử lý event. Người phỏng vấn hay đưa `onClick={doSomething()}` và hỏi vì sao trang bị treo, hoặc hỏi cách xử lý submit form cho đúng.

# Question: evt-call
intent: Debugging
format: SingleChoice
difficulty: 1

## Prompt
`<button onClick={setOpen(true)}>Open</button>` ném lỗi "Too many re-renders" ngay khi component xuất hiện. Vì sao?

## Choices
- [ ] Phải `await` `setOpen` :: Hàm set state không phải async.
- [x] `setOpen(true)` được gọi trong lúc render thay vì được truyền làm handler; nó set state, gây ra lần render khác, mãi mãi :: Hãy dùng `onClick={() => setOpen(true)}`.
- [ ] Nút không thể set state :: Handler nào cũng có thể set state.

## Answer
Biểu thức trong ngoặc nhọn được tính trong lúc render, nên `setOpen(true)` chạy ngay, lên lịch render lại, rồi lại chạy, cứ thế. Hãy truyền một hàm: `onClick={() => setOpen(true)}`.

## Key points
- Truyền hàm, đừng gọi nó
- Set state trong lúc render gây vòng lặp

## Why it matters
Một trong những lỗi phổ biến nhất của người mới.

# Question: evt-form
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Bạn cần một form đăng nhập submit khi người dùng click nút hoặc nhấn Enter, mà không tải lại trang. Bạn viết handler thế nào?

## Answer
Tôi đặt handler ở event `onSubmit` của form, không phải `onClick` của nút, và để nút là `type="submit"`, nên cả click lẫn nhấn Enter trong ô nhập đều submit form. Trong handler tôi gọi `e.preventDefault()` để chặn hành vi mặc định submit và tải lại cả trang của trình duyệt, rồi đọc giá trị input được điều khiển từ state, validate, và gọi hàm đăng nhập, đồng thời disable nút trong lúc request đang chạy để tránh submit hai lần. Kiểu của handler là `React.FormEvent<HTMLFormElement>`.

## Key points
- onSubmit trên form, nút có type submit
- preventDefault để chặn tải lại trang
- Phím Enter tự động hoạt động
- Disable khi đang submit

## Why it matters
Form có trong hầu hết ứng dụng và rất dễ làm sai một cách tinh vi.
