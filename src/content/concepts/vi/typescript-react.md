---
summary: TypeScript gán kiểu cho props, state, event và dữ liệu API của component React, bắt lỗi trước cả trình duyệt. Định kiểu props bằng type hoặc interface, để useState tự suy luận khi có thể, và mô hình hoá dữ liệu có thể thiếu bằng union type.
---

# Lesson

### Props

```tsx
type ButtonProps = {
  variant?: 'primary' | 'ghost';             // không bắt buộc, chỉ nhận hai giá trị
  disabled?: boolean;
  onClick: () => void;
  children: React.ReactNode;                 // bất cứ thứ gì render được
};

function Button({ variant = 'primary', disabled = false, onClick, children }: ButtonProps) {
  return <button className={variant} disabled={disabled} onClick={onClick}>{children}</button>;
}
```

Để nhận mọi thuộc tính gốc của button: `type ButtonProps = React.ComponentProps<'button'> & { variant?: ... }`.

### State

```tsx
const [count, setCount] = useState(0);                 // suy luận: number
const [user, setUser] = useState<User | null>(null);    // tường minh: bắt đầu là null
const [items, setItems] = useState<Product[]>([]);      // mảng rỗng cần khai báo kiểu
```

Với `User | null`, TypeScript buộc bạn xử lý `null` trước khi dùng `user.name`.

### Event

```tsx
function handleChange(e: React.ChangeEvent<HTMLInputElement>) { setName(e.target.value); }
function handleSubmit(e: React.FormEvent<HTMLFormElement>) { e.preventDefault(); }
```

Handler viết inline tự suy luận kiểu.

### Mô hình hoá trạng thái request

```tsx
type State =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'success'; data: Product[] };
```

Một **discriminated union** khiến các tổ hợp vô lý (đang tải *và* có dữ liệu *và* có lỗi) không thể biểu diễn được, và `switch (state.status)` thu hẹp kiểu trong từng nhánh.

### Dữ liệu API không đáng tin

`await res.json()` trả về `any`. Viết `as Product[]` chỉ làm trình biên dịch im lặng; nó không kiểm tra dữ liệu. Với dữ liệu từ bên ngoài, hãy validate ở ranh giới (ví dụ bằng Zod) hoặc ít nhất xử lý các dạng dữ liệu không mong đợi.

### Nên tránh

- `any`: tắt kiểm tra kiểu. Ưu tiên `unknown` rồi thu hẹp.
- Toán tử khẳng định non-null `!` để dập lỗi mà bạn chưa suy nghĩ kỹ.
- `React.FC` là tuỳ chọn; định kiểu trực tiếp cho props là phong cách phổ biến hiện nay.

# Common mistakes

- `useState([])` suy luận ra `never[]`, rồi lỗi khi push.
- Coi `as SomeType` trên response API là validation.
- `any` ở khắp nơi, mất hết lợi ích.
- Nhiều biến boolean (`isLoading`, `isError`) có thể mâu thuẫn nhau.
- Lạm dụng `!` để dập lỗi null.

# In practice

Phần lớn codebase React mới dùng TypeScript. Người phỏng vấn hỏi bạn định kiểu props và children thế nào, xử lý state có thể null ra sao, và vì sao `as` không phải là validation.

# Question: tsr-union
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Một component dùng `const [isLoading, setIsLoading] = useState(false); const [error, setError] = useState<string | null>(null); const [data, setData] = useState<Order[] | null>(null);`. Một lỗi khiến spinner và thông báo lỗi hiện cùng lúc. TypeScript giúp ngăn điều này thế nào?

## Answer
Ba state riêng rẽ có thể trôi vào những tổ hợp lẽ ra không thể xảy ra, như đang tải mà lỗi cũ vẫn còn. Tôi sẽ mô hình hoá bằng một discriminated union: `type State = { status: 'idle' } | { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; data: Order[] }`, lưu trong một `useState<State>` duy nhất. Mỗi lần chuyển trạng thái thay thế toàn bộ state, nên không thể vừa đang tải vừa có lỗi, và `data` chỉ tồn tại ở trường hợp thành công. Render bằng `switch (state.status)` cho phép TypeScript thu hẹp kiểu trong từng nhánh, và với kiểm tra đầy đủ (exhaustiveness check), nó báo lỗi nếu một trạng thái mới chưa được xử lý.

## Key points
- Các boolean riêng rẽ cho phép trạng thái vô lý
- Discriminated union với trường status
- Một state duy nhất được thay thế mỗi lần chuyển
- Thu hẹp kiểu trong switch; kiểm tra đầy đủ

## Why it matters
Cho thấy kiểu dữ liệu cải thiện thiết kế, không chỉ bắt lỗi gõ nhầm.

# Question: tsr-as
intent: Conceptual
format: SingleChoice
difficulty: 2

## Prompt
`const products = (await res.json()) as Product[];` `as Product[]` đảm bảo điều gì lúc runtime?

## Choices
- [ ] Response là một mảng sản phẩm hợp lệ :: Type assertion bị xoá khi biên dịch.
- [x] Không gì cả; nó chỉ bảo trình biên dịch tin bạn, nên dữ liệu sai dạng sẽ gây lỗi về sau :: Hãy validate dữ liệu bên ngoài, ví dụ bằng thư viện schema.
- [ ] Các trường bị thiếu được điền giá trị mặc định :: Không có code nào được sinh ra.

## Answer
Kiểu TypeScript biến mất sau khi biên dịch. Assertion chỉ thay đổi điều trình biên dịch tin tưởng. Nếu API trả về object lỗi hoặc dạng khác, code sẽ lỗi về sau ở những chỗ khó hiểu. Hãy validate dữ liệu ở ranh giới.

## Key points
- Kiểu bị xoá lúc runtime
- Assertion không phải validation

## Why it matters
Một giả định sai phổ biến về TypeScript.
