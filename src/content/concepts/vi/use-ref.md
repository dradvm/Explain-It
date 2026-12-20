---
summary: useRef giữ một giá trị có thể thay đổi, tồn tại qua các lần render mà không gây ra render. Dùng nó để truy cập phần tử DOM (focus, cuộn, đo kích thước) và giữ các giá trị như ID của timer; không bao giờ dùng nó cho dữ liệu hiển thị trên giao diện.
---

# Lesson

`useRef(initial)` trả về một object `{ current: initial }` giữ nguyên trong suốt vòng đời của component. Thay đổi `ref.current` **không** gây render lại.

### Cách dùng 1: truy cập DOM

```tsx
function SearchBox() {
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { inputRef.current?.focus(); }, []);   // focus khi mount
  return <input ref={inputRef} aria-label="Search" />;
}
```

React gán `inputRef.current` bằng node DOM sau khi commit và đặt lại về `null` khi unmount. Các trường hợp thường gặp: focus, cuộn tới phần tử, đo kích thước, tích hợp thư viện không phải React (biểu đồ, bản đồ).

### Cách dùng 2: giá trị không được gây render

```tsx
function Stopwatch() {
  const [ms, setMs] = useState(0);
  const timerId = useRef<number | null>(null);

  function start() {
    if (timerId.current) return;
    timerId.current = window.setInterval(() => setMs((m) => m + 100), 100);
  }
  function stop() {
    if (timerId.current) clearInterval(timerId.current);
    timerId.current = null;
  }
  useEffect(() => stop, []);                               // xoá khi unmount
  return <p>{(ms / 1000).toFixed(1)}s <button onClick={start}>Start</button><button onClick={stop}>Stop</button></p>;
}
```

ID của interval cần cho các handler nhưng không bao giờ hiển thị, nên dùng ref là phù hợp.

### Ref và state

| | `useState` | `useRef` |
|---|---|---|
| Thay đổi có gây render lại | Có | Không |
| Giá trị trong lần render hiện tại | Một ảnh chụp | Luôn là giá trị mới nhất |
| Dùng cho | Mọi thứ hiển thị trên màn hình | Node DOM, timer, giá trị trước đó, cờ |

Nếu màn hình cần thay đổi khi giá trị thay đổi, đó là state.

### Quy tắc

- Không đọc hay ghi `ref.current` trong lúc render (trừ khởi tạo lười); hãy làm trong effect và handler.
- Truyền ref cho component của chính bạn: ở React 19, `ref` là một prop bình thường; các phiên bản cũ cần `forwardRef`.
- Ưu tiên các prop khai báo (`autoFocus`, giá trị được điều khiển) trước khi động vào DOM.

# Common mistakes

- Lưu dữ liệu hiển thị trong ref rồi thắc mắc vì sao màn hình không cập nhật.
- Truy cập `ref.current` trong lúc render, khi nó có thể vẫn là `null`.
- Quên kiểm tra `null` với ref DOM.
- Dùng ref để sửa nội dung DOM mà React đang kiểm soát.
- Không xoá timer lưu trong ref khi unmount.

# In practice

Ref xuất hiện trong quản lý focus (dialog, lỗi form), infinite scroll, đo kích thước phần tử, và bọc các widget của bên thứ ba. Người phỏng vấn thích hỏi ref khác state thế nào.

# Question: ref-vs-state
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
`useRef` và `useState` khác nhau thế nào, và khi nào bạn chọn mỗi loại?

## Answer
Cả hai đều giữ giá trị qua các lần render, nhưng thay đổi state bằng hàm setter sẽ lên lịch render lại và mỗi lần render thấy một ảnh chụp của state, còn thay đổi `ref.current` chỉ là phép gán bình thường, không gây render lại và luôn giữ giá trị mới nhất. Tôi dùng state cho mọi thứ ảnh hưởng đến thứ được hiển thị, như giá trị form, cờ mở/đóng và dữ liệu đã tải. Tôi dùng ref cho những giá trị giao diện không hiển thị nhưng code cần nhớ, như ID của timer hay interval, một AbortController, hoặc giá trị trước đó, và để truy cập node DOM cho focus, cuộn hoặc đo kích thước. Nếu tôi đặt dữ liệu hiển thị trong ref, màn hình sẽ không cập nhật.

## Key points
- Cả hai đều tồn tại qua các lần render
- Cập nhật state gây render lại; thay đổi ref thì không
- State là ảnh chụp; ref luôn là giá trị hiện tại
- State cho dữ liệu hiển thị; ref cho DOM và giá trị không hiển thị

## Why it matters
Một câu hỏi so sánh hook tiêu chuẩn.

# Question: ref-render
intent: Debugging
format: SingleChoice
difficulty: 2
parent: ref-vs-state

## Prompt
Một component lưu số lần click bằng `countRef.current += 1` trong handler click và render `{countRef.current}`. Click không làm con số trên màn hình thay đổi. Vì sao?

## Choices
- [ ] Ref bị reset ở mỗi lần render :: Ref tồn tại qua các lần render.
- [x] Thay đổi ref không gây render lại, nên màn hình vẫn hiển thị giá trị cũ :: Giá trị hiển thị phải nằm trong state.
- [ ] Handler chưa được gắn :: Giá trị vẫn đang thay đổi, chỉ là không được hiển thị.

## Answer
Giá trị của ref có tăng, nhưng React không biết cần render lại. Hãy dùng `useState` cho mọi thứ được hiển thị.

## Key points
- Thay đổi ref không gây render lại
- Dữ liệu hiển thị là state

## Why it matters
Xác nhận sự khác biệt cốt lõi trong thực tế.
