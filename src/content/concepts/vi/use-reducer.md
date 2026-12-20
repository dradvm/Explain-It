---
summary: useReducer chuyển việc cập nhật state vào một hàm reducer thuần, nhận state hiện tại và một action rồi trả về state tiếp theo. Nó phù hợp với state có nhiều trường liên quan và nhiều kiểu chuyển trạng thái, đồng thời giúp logic cập nhật dễ test.
---

# Lesson

Khi một component có nhiều lời gọi `useState` thay đổi cùng nhau, và mỗi handler cập nhật ba trong số đó, logic sẽ bị rải rác. `useReducer` gom nó về một chỗ.

```tsx
type CartItem = { id: string; name: string; price: number; qty: number };
type CartState = { items: CartItem[] };
type CartAction =
  | { type: 'added'; item: Omit<CartItem, 'qty'> }
  | { type: 'quantityChanged'; id: string; qty: number }
  | { type: 'removed'; id: string }
  | { type: 'cleared' };

function cartReducer(state: CartState, action: CartAction): CartState {
  switch (action.type) {
    case 'added': {
      const existing = state.items.find((i) => i.id === action.item.id);
      return existing
        ? { items: state.items.map((i) => (i.id === existing.id ? { ...i, qty: i.qty + 1 } : i)) }
        : { items: [...state.items, { ...action.item, qty: 1 }] };
    }
    case 'quantityChanged':
      return { items: state.items.map((i) => (i.id === action.id ? { ...i, qty: Math.max(1, action.qty) } : i)) };
    case 'removed':
      return { items: state.items.filter((i) => i.id !== action.id) };
    case 'cleared':
      return { items: [] };
  }
}

function Cart() {
  const [state, dispatch] = useReducer(cartReducer, { items: [] });
  const total = state.items.reduce((sum, i) => sum + i.price * i.qty, 0);   // tính ra, không lưu
  return <button onClick={() => dispatch({ type: 'cleared' })}>Clear ({total})</button>;
}
```

### Quy tắc cho reducer

- **Thuần**: không gọi API, không giá trị ngẫu nhiên, không sửa trực tiếp. Trả về object **mới**; `state.items.push(...)` sẽ không gây render lại.
- Action mô tả **điều đã xảy ra** (`added`, `removed`), không phải cách gán từng trường.
- Giá trị suy ra được (tổng, số lượng) được tính trong lúc render, không lưu lại.

### Lợi ích

- Mọi kiểu chuyển trạng thái ở một chỗ, đọc như một danh sách sự kiện.
- Reducer là hàm bình thường: **unit test nó** mà không cần render gì.
- `dispatch` ổn định, nên truyền nó qua context hoặc cho component con đã memo không gây render thừa.
- Kết hợp với discriminated union cho action, TypeScript kiểm tra các trường của từng action.

### useState hay useReducer?

`useState` cho các giá trị đơn giản, độc lập. `useReducer` khi nhiều trường thay đổi cùng nhau, state tiếp theo phụ thuộc state trước theo cách không đơn giản, hoặc nhiều handler cùng cập nhật một state. `useReducer` cộng với context là một store nhẹ cho toàn ứng dụng.

# Common mistakes

- Sửa trực tiếp state trong reducer.
- Side effect (fetch, lưu dữ liệu) trong reducer; hãy làm chúng trong handler hoặc effect.
- Lưu những giá trị có thể suy ra.
- Dùng reducer cho một biến boolean duy nhất.
- Đặt tên action chỉ như các setter (`setItems`), làm mất ý nghĩa.

# In practice

Giỏ hàng, form nhiều bước và trình soạn thảo là những trường hợp điển hình dùng reducer. Redux Toolkit dùng cùng ý tưởng reducer, nên hiểu `useReducer` sẽ áp dụng được ngay.

# Question: red-when
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Khi nào bạn chọn `useReducer` thay vì `useState`?

## Answer
Tôi dùng `useState` cho các giá trị đơn giản, độc lập như một nút bật/tắt hay một ô nhập. Tôi chuyển sang `useReducer` khi nhiều phần state thay đổi cùng nhau, khi state tiếp theo phụ thuộc state trước qua các quy tắc không đơn giản, hoặc khi nhiều event handler cùng cập nhật một state, như giỏ hàng hay form nhiều bước. Reducer đặt mọi kiểu chuyển trạng thái trong một hàm thuần, nên logic đọc được như một tập action có tên, dễ unit test mà không cần render, và ít có khả năng để state không nhất quán. `dispatch` cũng ổn định, nên tiện truyền xuống qua context.

## Key points
- useState cho giá trị đơn giản, độc lập
- useReducer cho các trường liên quan và chuyển trạng thái phức tạp
- Toàn bộ logic trong một hàm thuần
- Dễ test; dispatch ổn định

## Why it matters
Kiểm tra khả năng đánh giá cấu trúc state.

# Question: red-mutate
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một reducer xử lý `added` bằng `state.items.push(action.item); return state;`. Giao diện giỏ hàng không cập nhật. Vì sao?

## Choices
- [ ] React không cho dùng `push` trên mảng :: Được phép, nhưng ở đây nó sửa trực tiếp state.
- [x] Reducer trả về cùng một object state, nên React thấy không có thay đổi và bỏ qua việc render lại :: Hãy trả về object mới: `{ ...state, items: [...state.items, action.item] }`.
- [ ] Reducer phải là async :: Reducer là đồng bộ và thuần.

## Answer
React so sánh state trả về với state trước theo tham chiếu. Sửa trực tiếp rồi trả về cùng object trông như "không thay đổi". Luôn trả về object và mảng mới.

## Key points
- So sánh theo tham chiếu
- Trả về state mới, không sửa trực tiếp

## Why it matters
Lỗi reducer phổ biến nhất.
