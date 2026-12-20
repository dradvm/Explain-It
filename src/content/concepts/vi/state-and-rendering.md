---
summary: Set state không thay đổi biến ngay lập tức; nó lên lịch một lần render lại với ảnh chụp mới. React so sánh output mới với output trước (virtual DOM) và chỉ cập nhật những gì thay đổi trong DOM thật.
---

# Lesson

### Render là gọi hàm của bạn

Khi state thay đổi, React gọi lại hàm component của bạn. JSX trả về mô tả giao diện cho **lần render đó**. React so sánh nó với kết quả trước (**reconciliation**, thường được giải thích là so sánh một "virtual DOM") và áp dụng thay đổi tối thiểu vào DOM thật, vốn là phần chậm.

Một component render lại khi:

- state của chính nó thay đổi,
- component cha render lại (mặc định là vậy, kể cả khi props giống hệt),
- một context nó dùng thay đổi.

### State là một ảnh chụp

```tsx
const [count, setCount] = useState(0);

function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  console.log(count); // vẫn là 0
}
```

Trong lần render này, `count` là 0 ở mọi nơi. Cả hai lời gọi đều đặt nó thành `0 + 1`, nên kết quả là 1, không phải 2, và log hiển thị giá trị cũ. Giá trị mới xuất hiện ở lần render **kế tiếp**.

Khi giá trị tiếp theo phụ thuộc giá trị trước, hãy dùng **hàm cập nhật (updater function)**:

```tsx
setCount(c => c + 1);
setCount(c => c + 1); // giờ là 2
```

React cũng **gộp (batch)** nhiều lần cập nhật state trong cùng một event thành một lần render lại.

### Không bao giờ sửa trực tiếp state

React quyết định có render lại hay không bằng cách so sánh tham chiếu. Sửa trực tiếp vẫn giữ nguyên tham chiếu:

```tsx
// Sai: cùng một mảng, React có thể không render lại
todos.push(newTodo);
setTodos(todos);

// Đúng: một mảng mới
setTodos([...todos, newTodo]);
setUser({ ...user, name: "Lan" });
setTodos(todos.filter(t => t.id !== id));
setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
```

### Render lại thường không sao

Render lại rẻ so với cập nhật DOM. Chỉ tối ưu (`React.memo`, `useMemo`, `useCallback`) khi đo được một vấn đề thật.

# Common mistakes

- Mong biến state thay đổi ngay sau khi gọi setter.
- Gọi `setCount(count + 1)` nhiều lần và mong tăng nhiều lần.
- Sửa trực tiếp mảng hoặc object trong state.
- Bọc mọi thứ trong `useMemo` và `useCallback` mà không có lý do đo được.

# In practice

Phần lớn lỗi "giao diện không cập nhật" là do sửa trực tiếp, và phần lớn lỗi "giá trị chậm một nhịp" đến từ việc đọc state ngay sau khi set. React DevTools Profiler cho thấy component nào render lại và vì sao.

# Question: sr-snapshot
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
`count` bắt đầu bằng 0. Sau một lần click, màn hình hiển thị gì, và log ra gì?

```tsx
function handleClick() {
  setCount(count + 1);
  setCount(count + 1);
  setCount(count + 1);
  console.log(count);
}
```

## Choices
- [ ] Màn hình hiển thị 3, log ra 3 :: State không thay đổi trong lần render hiện tại.
- [ ] Màn hình hiển thị 3, log ra 0 :: Mỗi lời gọi tính `0 + 1`, nên kết quả là 1.
- [x] Màn hình hiển thị 1, log ra 0 :: `count` là 0 suốt lần render này; mọi lời gọi đều đặt nó thành 1.

## Answer
Màn hình hiển thị 1 và log ra 0. State là ảnh chụp của lần render hiện tại: `count` là 0 trong handler này, nên cả ba lời gọi đều đặt nó thành `0 + 1`. Log đọc cùng ảnh chụp đó. Dùng `setCount(c => c + 1)` ba lần sẽ cho ra 3.

## Key points
- State là ảnh chụp theo từng lần render
- Lặp lại `count + 1` dùng cùng một giá trị
- Hàm cập nhật cho các cập nhật phụ thuộc nhau

## Why it matters
Một câu hỏi mẹo React được ưa thích để kiểm tra mô hình render.

# Question: sr-mutation
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Handler "đánh dấu hoàn thành" này thay đổi dữ liệu, nhưng checkbox trên màn hình không cập nhật. Vì sao, và bạn sửa thế nào?

```tsx
function toggle(id: number) {
  const todo = todos.find(t => t.id === id)!;
  todo.done = !todo.done;
  setTodos(todos);
}
```

## Answer
Nó sửa trực tiếp object todo hiện có và truyền lại cùng tham chiếu mảng cho `setTodos`. React so sánh state mới với state cũ theo tham chiếu, thấy cùng một mảng, và bỏ qua việc render lại. Sửa trực tiếp còn làm hỏng những thứ dựa vào giá trị trước, như component con đã memo. Cách sửa là tạo object mới cho phần đã thay đổi:

```tsx
setTodos(todos.map(t => (t.id === id ? { ...t, done: !t.done } : t)));
```

hoặc `setTodos(prev => prev.map(...))` để an toàn với các cập nhật được gộp.

## Key points
- Sửa trực tiếp giữ nguyên tham chiếu
- React bỏ qua khi tham chiếu không đổi
- Tạo mảng mới và object mới cho phần tử đã thay đổi

## Why it matters
Nguyên nhân phổ biến nhất của lỗi "React không cập nhật".

# Question: sr-vdom
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Virtual DOM là gì, và vì sao React dùng nó?

## Answer
Khi state thay đổi, React chạy lại component và nhận được một mô tả giao diện mới, là một cây các object JavaScript nhẹ thường gọi là virtual DOM. Nó so sánh cây mới này với cây trước, quá trình gọi là reconciliation, tính ra tập thay đổi tối thiểu, và chỉ áp dụng những thay đổi đó vào DOM thật của trình duyệt. Cập nhật DOM thật tương đối tốn kém, nên gộp và giảm thiểu các cập nhật đó giúp giao diện nhanh, trong khi lập trình viên có thể viết code như thể toàn bộ giao diện được render lại từ state hiện tại mỗi lần, điều dễ suy luận hơn nhiều.

## Key points
- Mô tả nhẹ của giao diện bằng JS
- So sánh cây cũ và mới (reconciliation)
- Áp dụng thay đổi tối thiểu vào DOM thật
- Lợi ích: code khai báo với hiệu năng tốt

## Why it matters
Một câu hỏi phỏng vấn React rất phổ biến với fresher.
