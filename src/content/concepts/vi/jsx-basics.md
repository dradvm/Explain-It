---
summary: JSX là cú pháp được biên dịch thành lời gọi hàm tạo ra React element. Nó là JavaScript kèm markup: biểu thức đặt trong dấu ngoặc nhọn, thuộc tính dùng camelCase như className, và điều kiện viết bằng toán tử ba ngôi và &&.
---

# Lesson

JSX trông giống HTML nhưng được biên dịch thành JavaScript:

```tsx
const el = <h1 className="title">Hello, {user.name}</h1>;
// được biên dịch gần như thành:
const el = jsx('h1', { className: 'title', children: ['Hello, ', user.name] });
```

Kết quả là một object thường mô tả thứ cần render, gọi là **React element**. React so sánh các mô tả này giữa các lần render và cập nhật DOM thật.

### Quy tắc

- **Một gốc** cho mỗi biểu thức; dùng fragment `<>...</>` để không phải thêm `div`.
- **Đóng mọi thẻ**: `<img />`, `<input />`.
- **Thuộc tính camelCase**: `className`, `htmlFor`, `onClick`, `tabIndex`; `style` nhận một object: `style={{ marginTop: 8 }}`.
- **Ngoặc nhọn chứa biểu thức**, không chứa câu lệnh: `{items.length}`, `{formatPrice(p)}`, nhưng không được `if` hay `for`.
- Văn bản trong ngoặc nhọn được **escape** tự động, giúp chống XSS. `dangerouslySetInnerHTML` tắt cơ chế đó; chỉ dùng với HTML đã được làm sạch.

### Render có điều kiện

```tsx
{isLoading ? <Spinner /> : <ProductList items={items} />}
{error && <p role="alert">{error}</p>}
{count > 0 && <Badge>{count}</Badge>}
```

Cẩn thận: `{items.length && <List />}` sẽ render **`0`** khi mảng rỗng, vì `0` là giá trị React hiển thị. Hãy dùng `items.length > 0 &&`.

Component trả về `null` thì không render gì.

### Danh sách

```tsx
<ul>
  {products.map((p) => <li key={p.id}>{p.name}</li>)}
</ul>
```

Mỗi phần tử cần một `key` ổn định.

### Component viết hoa chữ cái đầu

`<button>` là phần tử HTML; `<Button>` là component của bạn. Tên viết thường được coi là thẻ DOM.

# Common mistakes

- Dùng `class` thay vì `className`, `for` thay vì `htmlFor`.
- `{count && ...}` render ra `0`.
- Đặt câu lệnh `if` trong ngoặc nhọn.
- Dùng `dangerouslySetInnerHTML` với dữ liệu người dùng nhập.
- Đặt tên component viết thường.

# In practice

Bạn viết JSX trong mọi file React. Người phỏng vấn hỏi JSX được biên dịch thành gì để kiểm tra bạn biết nó chỉ là JavaScript, và lỗi `&&` với `0` là câu hỏi đọc code kinh điển.

# Question: jsx-what
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
JSX là gì, và thứ trình duyệt thực sự chạy là gì?

## Answer
JSX là phần mở rộng cú pháp cho phép viết code giống markup bên trong JavaScript. Trình duyệt không chạy trực tiếp được; một trình biên dịch như TypeScript, Babel hoặc esbuild trong Vite biến mỗi thẻ thành một lời gọi hàm, như `jsx('h1', { className: 'title', children: ... })`, trả về một object thường gọi là React element mô tả thứ cần hiển thị. React dùng các object đó để dựng và cập nhật DOM. Vì nó là JavaScript, biểu thức đặt trong ngoặc nhọn, thuộc tính theo tên property của DOM như `className`, và giá trị trong ngoặc nhọn được escape mặc định.

## Key points
- Phần mở rộng cú pháp, không phải HTML
- Biên dịch thành lời gọi hàm trả về React element
- Element là object thường mô tả giao diện
- Ngoặc nhọn cho biểu thức; escape mặc định

## Why it matters
Hiểu biết cơ bản mà người phỏng vấn kiểm tra từ sớm.

# Question: jsx-zero
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`messages` là một mảng rỗng. Đoạn này render ra gì?

```tsx
<div>{messages.length && <MessageList items={messages} />}</div>
```

## Choices
- [ ] Không có gì bên trong div :: `0 && ...` cho ra `0`, và React có render số.
- [x] Chữ `0` :: `messages.length` là `0`, `&&` trả về nó, và React hiển thị con số đó.
- [ ] Một `MessageList` rỗng :: Vế phải không bao giờ được tính.

## Answer
Nó render ra `0`. Hãy dùng `messages.length > 0 && ...` hoặc toán tử ba ngôi để điều kiện là boolean.

## Key points
- && trả về giá trị bên trái khi nó falsy
- React render 0 nhưng không render false

## Why it matters
Một lỗi thật hay xuất hiện trong giao diện production.
