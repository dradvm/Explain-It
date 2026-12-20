---
summary: Props là đầu vào component nhận từ cha và không được thay đổi; state là dữ liệu component sở hữu và cập nhật theo thời gian. Thay đổi state làm component render lại; props chỉ thay đổi khi cha render lại với giá trị mới.
---

# Lesson

Component React là các hàm biến dữ liệu thành giao diện. Dữ liệu đó đến từ hai nơi.

### Props: được truyền vào từ cha

```tsx
function Greeting({ name }: { name: string }) {
  return <h2>Hello, {name}</h2>;
}

<Greeting name="Lan" />
```

- Chỉ đọc bên trong component. Không bao giờ làm `props.name = "x"`.
- Do cha sở hữu và kiểm soát. Khi cha render với props mới, con render lại.
- Có thể là bất kỳ giá trị nào, kể cả hàm (callback) và element khác (`children`).

### State: do component sở hữu

```tsx
function Counter() {
  const [count, setCount] = useState(0);
  return <button onClick={() => setCount(count + 1)}>Clicked {count} times</button>;
}
```

- Riêng tư với component, component thay đổi nó bằng hàm setter.
- Gọi setter sẽ lên lịch **render lại** với giá trị mới.
- Tồn tại qua các lần render, khác với biến cục bộ thông thường bị reset mỗi lần render.

### Chúng phối hợp thế nào

Dữ liệu chảy **xuống** qua props; thay đổi đi **lên** qua callback props:

```tsx
function TodoApp() {
  const [todos, setTodos] = useState<string[]>([]);
  return (
    <>
      <AddTodo onAdd={text => setTodos([...todos, text])} />
      <TodoList items={todos} />
    </>
  );
}
```

`TodoApp` sở hữu state; `TodoList` nhận nó dưới dạng props; `AddTodo` báo phần tử mới qua một prop là hàm.

### Cái gì nên là state?

Không phải mọi thứ. Nếu một giá trị có thể **tính ra** từ props hoặc state khác, hãy tính nó trong lúc render thay vì lưu lại:

```tsx
const remaining = todos.filter(t => !t.done).length; // suy ra, không phải state
```

State trùng lặp sẽ bị lệch nhau.

# Common mistakes

- Sửa props, hoặc sao chép props vào state rồi thắc mắc vì sao nó không cập nhật.
- Lưu giá trị suy ra được vào state.
- Dùng biến thường thay vì state và mong giao diện cập nhật.
- Sửa trực tiếp object hay mảng trong state thay vì tạo cái mới.

# In practice

Câu hỏi đầu tiên với bất kỳ dữ liệu nào trong React là "ai sở hữu nó?". Câu trả lời quyết định nó có phải state không, và nằm ở component nào, còn mọi thứ bên dưới nhận nó dưới dạng props.

# Question: pvs-explain
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Props và state trong React khác nhau thế nào?

## Answer
Props là đầu vào do component cha truyền cho component, giống như tham số của hàm. Chúng chỉ đọc bên trong component và do cha kiểm soát; khi cha render lại với giá trị khác, con nhận props mới. State là dữ liệu component sở hữu và tự quản lý bằng `useState` hoặc `useReducer`; nó tồn tại qua các lần render, và gọi setter sẽ lên lịch render lại với giá trị mới. Dữ liệu chảy xuống qua props, và component con báo thay đổi lên bằng cách gọi các hàm callback được truyền qua props. Giá trị có thể tính từ props hoặc state nên được suy ra trong lúc render thay vì lưu thành state.

## Key points
- Props: từ cha, chỉ đọc
- State: do component sở hữu, thay đổi qua setter
- Set state gây render lại
- Dữ liệu đi xuống, callback đi lên
- Suy ra thay vì lưu trùng lặp

## Why it matters
Câu hỏi React cơ bản nhất; hầu như buổi phỏng vấn nào cũng hỏi.

# Question: pvs-variable
intent: Debugging
format: SingleChoice
difficulty: 1
parent: pvs-explain

## Prompt
Click nút này log ra các số tăng dần, nhưng màn hình luôn hiển thị 0. Vì sao?

```tsx
function Likes() {
  let likes = 0;
  return <button onClick={() => { likes++; console.log(likes); }}>{likes} likes</button>;
}
```

## Choices
- [ ] `console.log` chặn việc render :: Log không ảnh hưởng tới render.
- [x] `likes` là biến thường: thay đổi nó không gây render lại, và nó bị reset về 0 ở mỗi lần render :: Hãy dùng `useState` để React render lại và giữ giá trị.
- [ ] Event handler không thể thay đổi biến :: Có thể; chỉ là thay đổi đó không gắn với việc render.

## Answer
Biến cục bộ thường không được React theo dõi. Thay đổi nó không lên lịch render lại, và mỗi lần render đều bắt đầu lại từ `let likes = 0`. Hãy dùng `const [likes, setLikes] = useState(0)` và `setLikes(likes + 1)`.

## Key points
- Biến thường không gây render
- Chúng bị reset mỗi lần render

## Why it matters
Một lỗi React kinh điển của người mới.
