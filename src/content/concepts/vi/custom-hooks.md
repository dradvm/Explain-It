---
summary: Custom hook là một hàm có tên bắt đầu bằng use và gọi các hook khác, cho phép các component dùng chung logic có state mà không dùng chung state. Hãy tách ra khi cùng một mẫu effect-và-state xuất hiện ở nhiều component.
---

# Lesson

Component có thể dùng chung giao diện bằng cách ghép. Để dùng chung **logic có dùng hook**, như một subscription, một giá trị được debounce, hay đồng bộ với local storage, bạn tách ra một custom hook.

```tsx
function useDebouncedValue<T>(value: T, delayMs = 300): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(id);
  }, [value, delayMs]);
  return debounced;
}

function ProductSearch() {
  const [query, setQuery] = useState('');
  const debouncedQuery = useDebouncedValue(query, 400);
  const results = useProductSearch(debouncedQuery);     // một custom hook khác
  ...
}
```

### Mỗi lần gọi có state riêng

Hai component cùng gọi `useDebouncedValue` sẽ có state **độc lập**. Custom hook dùng chung *logic*, không dùng chung dữ liệu. Để dùng chung dữ liệu, hãy dùng context hoặc store.

### Một ví dụ khác

```tsx
function useLocalStorage<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : initial;
    } catch {
      return initial;                                   // storage bị hỏng hoặc bị chặn
    }
  });
  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value));
  }, [key, value]);
  return [value, setValue] as const;
}
```

### Nguyên tắc

- Tên **phải** bắt đầu bằng `use`, để quy tắc lint kiểm tra nó và người đọc biết nó tuân theo quy tắc của hook.
- Đặt tên theo **mục đích** (`useOnlineStatus`, `useCart`), không theo vòng đời (`useMount`).
- Trả về thứ nơi dùng cần: một giá trị, một tuple như `useState`, hoặc một object khi có nhiều trường.
- Hàm trả về từ hook nên ổn định (`useCallback`) nếu nơi dùng có thể đặt chúng vào dependency.
- Hàm phụ không gọi hook nào là hàm bình thường; đừng đặt tiền tố `use`.

### Test

Test hook thông qua một component nhỏ, hoặc dùng `renderHook` của React Testing Library.

# Common mistakes

- Mong hai component dùng cùng một hook sẽ dùng chung state.
- Hook không đặt tên bằng `use`, che giấu vi phạm quy tắc.
- Tách hook cho code chỉ dùng một lần, thêm tầng gián tiếp.
- Trả về tham chiếu hàm mới ở mỗi lần render, làm hỏng dependency của nơi dùng.
- Hook vòng đời chung chung (`useEffectOnce`) che giấu mục đích của effect.

# In practice

Codebase thực tế có các hook như `useAuth`, `useDebounce`, `useMediaQuery`, `useForm`. Thư viện dữ liệu cũng là hook: `useQuery` của TanStack Query, `useParams` của React Router. Người phỏng vấn có thể yêu cầu bạn viết một hook nhỏ, như `useDebounce` hay `useToggle`.

# Question: ch-write
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Ba component đều có cùng một đoạn code: một `useState` cho `isOnline` và một `useEffect` subscribe các event `online` và `offline` của trình duyệt kèm cleanup. Bạn loại bỏ sự trùng lặp thế nào, và sau đó các component có dùng chung một state không?

## Answer
Tôi tách ra một custom hook `useOnlineStatus()` chứa `useState(navigator.onLine)` và `useEffect` thêm listener cho `online` và `offline`, cập nhật state, và gỡ listener trong cleanup, rồi trả về `isOnline`. Mỗi component thay bản sao của mình bằng `const isOnline = useOnlineStatus();`. Các component không dùng chung một state: mỗi lần gọi hook có state và effect độc lập, nên mỗi component có subscription riêng. Ở đây không sao vì chúng đều đọc cùng một giá trị của trình duyệt. Nếu thực sự cần dữ liệu dùng chung, tôi dùng context hoặc store, hoặc `useSyncExternalStore` cho nguồn dữ liệu bên ngoài.

## Key points
- Tách thành hook tên use...
- Chứa state, effect và cleanup
- Mỗi lần gọi có state độc lập
- Context hoặc store cho dữ liệu dùng chung

## Why it matters
Một câu hỏi thực tế phổ biến về tái sử dụng logic.

# Question: ch-share
intent: Conceptual
format: SingleChoice
difficulty: 1
parent: ch-write

## Prompt
`Header` và `Sidebar` đều gọi `const [open, setOpen] = useToggle()`. `Header` gọi `setOpen(true)`. Điều gì xảy ra với `open` trong `Sidebar`?

## Choices
- [ ] Nó cũng thành true, vì chúng dùng cùng một hook :: Hook dùng chung logic, không dùng chung state.
- [x] Nó giữ nguyên; mỗi component có state riêng từ lần gọi của chính nó :: Để dùng chung state, hãy đưa state lên cha hoặc dùng context.
- [ ] React ném lỗi vì hook trùng lặp :: Dùng cùng một hook ở nhiều component là bình thường.

## Answer
Mỗi lần gọi hook tạo ra state riêng. Muốn dùng chung thì phải đưa state lên component cha chung hoặc dùng context hay store.

## Key points
- State độc lập cho mỗi lần gọi
- Đưa state lên hoặc dùng context để dùng chung

## Why it matters
Một hiểu lầm thường gặp.
