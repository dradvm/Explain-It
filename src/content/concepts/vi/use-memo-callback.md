---
summary: useMemo lưu đệm một giá trị đã tính và useCallback lưu đệm một hàm giữa các lần render, chỉ tính lại khi dependency thay đổi. Chúng có ý nghĩa với phép tính tốn kém và để giữ props ổn định cho component con đã memo; ở những chỗ khác chúng chỉ thêm chi phí mà không có lợi.
---

# Lesson

Mỗi lần render chạy lại toàn bộ hàm component, tạo ra object, mảng và hàm mới.

### useMemo: lưu đệm một giá trị

```tsx
const visible = useMemo(
  () => products.filter((p) => p.name.toLowerCase().includes(query.toLowerCase()))
                .sort(byPrice),
  [products, query],
);
```

React trả về kết quả đã lưu cho đến khi `products` hoặc `query` thay đổi. Đáng dùng khi phép tính tốn kém rõ rệt (hàng nghìn phần tử, sắp xếp nặng) và component render lại vì lý do khác.

### useCallback: lưu đệm một hàm

```tsx
const handleRemove = useCallback((id: string) => {
  setItems((items) => items.filter((i) => i.id !== id));
}, []);
```

`useCallback(fn, deps)` chính là `useMemo(() => fn, deps)`. Nó giữ **cùng một tham chiếu hàm** giữa các lần render.

### Vì sao tham chiếu quan trọng

```tsx
const Row = memo(function Row({ item, onRemove }: RowProps) { ... });

function List({ items }) {
  const handleRemove = (id: string) => { ... };          // hàm mới ở mỗi lần render
  return items.map((i) => <Row key={i.id} item={i} onRemove={handleRemove} />);
}
```

`memo` bỏ qua việc render lại `Row` khi props bằng nhau **theo tham chiếu**. Một `handleRemove` mới ở mỗi lần render khiến props luôn khác, nên `memo` vô tác dụng. `useCallback` sửa được điều đó. Điều tương tự áp dụng cho prop dạng object và mảng, cho giá trị trong dependency của effect, và giá trị của context.

### Khi nào không cần bận tâm

- Phép tính rẻ: bản thân việc memo cũng tốn bộ nhớ và phép so sánh.
- Hàm truyền cho phần tử DOM thường (`<button onClick>`): không có gì để bỏ qua.
- Component con không được memo: dù sao chúng cũng render lại.

Hãy đo bằng React DevTools Profiler trước. **React Compiler** có thể tự động thêm memo; khi project dùng nó, việc viết tay `useMemo`/`useCallback` ít cần hơn nhiều.

### Dependency

Thiếu dependency sẽ cho ra **giá trị cũ (stale)**: một callback với `[]` đọc `count` sẽ luôn thấy `count` của lần đầu. Hãy dùng quy tắc lint, hoặc cập nhật dạng hàm (`setX(x => ...)`) để khỏi phụ thuộc vào state.

# Common mistakes

- Bọc mọi thứ trong `useMemo`/`useCallback` "cho hiệu năng".
- Dùng `useCallback` cho component con không được bọc `memo`.
- Thiếu dependency gây stale closure.
- Dùng `useMemo` cho side effect.
- Coi memo là một sự đảm bảo; React có thể bỏ bộ đệm.

# In practice

Phần lớn component không cần hook nào trong hai hook này. Chúng có ý nghĩa với danh sách lớn, phép tính nặng, context provider có giá trị là object, và custom hook trả về hàm mà nơi dùng đặt vào mảng dependency.

# Question: memo-when
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Đồng nghiệp đã bọc `React.memo` quanh component `ProductRow`, nhưng Profiler cho thấy mọi dòng vẫn render lại khi ô tìm kiếm ở component cha thay đổi. Component cha truyền `onSelect={(id) => setSelected(id)}` và `style={{ padding: 8 }}`. Giải thích và sửa.

## Answer
`React.memo` chỉ bỏ qua render lại khi mọi prop bằng nhau theo tham chiếu so với lần render trước. Component cha tạo một arrow function mới cho `onSelect` và một object mới cho `style` ở mỗi lần render, nên props luôn khác và `memo` không bao giờ có tác dụng. Tôi sẽ bọc handler trong `useCallback`, ở đây không cần dependency vì `setSelected` ổn định: `const handleSelect = useCallback((id) => setSelected(id), [])`, và chuyển object style cố định ra ngoài component hoặc dùng class CSS. Khi đó gõ vào ô tìm kiếm sẽ không còn làm render lại những dòng có sản phẩm không đổi. Tôi sẽ xác nhận bằng Profiler và chỉ giữ lại nếu danh sách đủ lớn để đáng kể.

## Key points
- memo so sánh props theo tham chiếu
- Hàm và object inline là mới ở mỗi lần render
- useCallback cho handler, object cố định hoặc được memo
- Kiểm chứng bằng Profiler

## Why it matters
Cho thấy bạn hiểu khi nào memo thực sự có tác dụng.

# Question: memo-stale
intent: CodeAnalysis
format: PredictOutput
difficulty: 3

## Prompt
`count` bắt đầu bằng 0. Người dùng click "+1" ba lần, rồi click "Log". Giá trị nào được log ra?

```tsx
const [count, setCount] = useState(0);
const log = useCallback(() => console.log(count), []);
// <button onClick={() => setCount(c => c + 1)}>+1</button>
// <button onClick={log}>Log</button>
```

## Choices
- [ ] 3 :: Callback được tạo ở lần render đầu và không bao giờ được tạo lại.
- [x] 0 :: Với dependency rỗng, `log` giữ closure từ lần render đầu, khi `count` là 0.
- [ ] undefined :: `count` có tồn tại trong closure.

## Answer
Nó log ra `0`. Mảng dependency rỗng nghĩa là hàm được lưu đệm đã bắt `count` từ lần render đầu. Hãy thêm `count` vào dependency, hoặc đọc giá trị mới nhất qua ref.

## Key points
- Callback được lưu đệm giữ closure ban đầu
- Thiếu dependency cho ra giá trị cũ

## Why it matters
Stale closure là lỗi hook kinh điển.
