---
summary: Một input được điều khiển (controlled) lấy giá trị từ state của React và báo mọi thay đổi qua onChange, nên React là nguồn sự thật duy nhất. Một input không được điều khiển (uncontrolled) tự giữ giá trị trong DOM, đọc bằng ref khi cần.
---

# Lesson

### Controlled

State của React giữ giá trị; input hiển thị nó và báo lại các thay đổi:

```tsx
function SignupForm() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();                       // chặn trình duyệt tải lại cả trang
    if (!email.includes("@")) return setError("Enter a valid email.");
    // gửi lên API...
  }

  return (
    <form onSubmit={handleSubmit}>
      <label htmlFor="email">Email</label>
      <input id="email" value={email} onChange={e => setEmail(e.target.value)} />
      {error && <p role="alert">{error}</p>}
      <button type="submit" disabled={email.length === 0}>Sign up</button>
    </form>
  );
}
```

Vì giá trị nằm trong state, bạn có thể validate ngay khi người dùng gõ, disable nút, định dạng dữ liệu nhập (như viết hoa mã), hoặc reset form bằng cách set state.

### Uncontrolled

DOM giữ giá trị; bạn đọc nó khi cần:

```tsx
function QuickSearch() {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <form onSubmit={e => { e.preventDefault(); search(inputRef.current!.value); }}>
      <input ref={inputRef} defaultValue="" />
    </form>
  );
}
```

Ít code và ít lần render hơn, nhưng React không biết giá trị giữa các lần submit. Input chọn file (`<input type="file">`) luôn là uncontrolled.

### Quy tắc

- Input controlled có `value` mà không có `onChange` là chỉ đọc: gõ phím không có tác dụng.
- Đừng chuyển qua lại giữa controlled và uncontrolled: `value={undefined}` rồi chuyển thành string sẽ gây cảnh báo của React. Hãy khởi tạo bằng `""`, không phải `undefined`.
- Dùng `defaultValue` cho giá trị ban đầu của input uncontrolled, `value` cho input controlled.

### Form lớn hơn

Với form có nhiều trường và validation, thư viện như React Hook Form (mặc định uncontrolled, nhanh) lo việc đăng ký trường, validation và lỗi với ít code lặp hơn.

### Đừng quên server

Validation phía client là để cải thiện trải nghiệm người dùng. API phải validate lại.

# Common mistakes

- Đặt `value` mà không có `onChange`, khiến input như bị đóng băng.
- Khởi tạo state bằng `undefined` và nhận cảnh báo controlled/uncontrolled.
- Quên `e.preventDefault()` trong `onSubmit`, khiến trang tải lại.
- Thiếu label cho input, ảnh hưởng accessibility.
- Chỉ tin vào validation phía client.

# In practice

Input controlled là mặc định trong phần lớn code React vì chúng giúp validation và giao diện có điều kiện trở nên dễ dàng. Hãy biết phương án uncontrolled và khi nào thư viện form đáng dùng.

# Question: ctl-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Component controlled và uncontrolled trong React khác nhau thế nào? Khi nào bạn dùng mỗi loại?

## Answer
Giá trị của component controlled đến từ state của React: prop `value` của input gắn với state và `onChange` cập nhật state đó, nên React là nguồn sự thật duy nhất. Điều này giúp dễ validate khi người dùng gõ, định dạng dữ liệu nhập, disable nút theo điều kiện, hoặc reset form. Component uncontrolled giữ giá trị trong DOM; bạn cho nó một `defaultValue` và đọc giá trị bằng ref khi cần, như khi submit. Cách này ít code và ít lần render hơn, phù hợp với form đơn giản hoặc input chọn file, vốn luôn là uncontrolled. Tôi dùng input controlled làm mặc định và cân nhắc input uncontrolled hoặc thư viện như React Hook Form cho form lớn.

## Key points
- Controlled: giá trị từ state cộng với onChange
- Uncontrolled: DOM giữ giá trị, đọc qua ref
- Đánh đổi và ví dụ cho mỗi loại
- Input chọn file là uncontrolled

## Why it matters
Một câu hỏi tiêu chuẩn về form trong React.

# Question: ctl-frozen
intent: Debugging
format: SingleChoice
difficulty: 1
parent: ctl-explain

## Prompt
`<input value={name} />` hiển thị tên ban đầu, nhưng gõ phím không có tác dụng. Vì sao?

## Choices
- [ ] Input cần thuộc tính `name` :: `name` không ảnh hưởng đến việc gõ.
- [x] Nó được điều khiển bởi `value` nhưng không có `onChange` để cập nhật state, nên React liên tục đặt lại giá trị :: Thêm `onChange={e => setName(e.target.value)}`.
- [ ] Input trong React phải dùng `defaultValue` :: `defaultValue` dành cho input uncontrolled; `value` hoạt động cùng `onChange`.

## Answer
Đặt `value` khiến input trở thành controlled: nó luôn hiển thị giá trị của state. Không có handler `onChange` cập nhật state, mỗi lần gõ phím lập tức bị ghi đè bởi giá trị không đổi. Hãy thêm `onChange={e => setName(e.target.value)}`.

## Key points
- `value` không có `onChange` là chỉ đọc

## Why it matters
Một trong những lỗi form đầu tiên mà mọi lập trình viên React gặp phải.
