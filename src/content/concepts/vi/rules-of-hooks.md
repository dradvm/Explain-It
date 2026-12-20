---
summary: Hook phải được gọi ở cấp cao nhất của component hoặc custom hook, theo cùng một thứ tự ở mọi lần render, không bao giờ trong điều kiện, vòng lặp hay callback. React ghép state của hook theo thứ tự gọi, nên thay đổi thứ tự sẽ làm lẫn lộn state.
---

# Lesson

### Hai quy tắc

1. **Chỉ gọi hook ở cấp cao nhất**: không trong `if`, vòng lặp, hàm lồng nhau, hay sau một lệnh `return` sớm.
2. **Chỉ gọi hook từ hàm React**: function component và custom hook (hàm có tên bắt đầu bằng `use`), không phải hàm thường hay class component.

### Vì sao thứ tự quan trọng

React không biết hook theo tên. Nó giữ một danh sách cho mỗi component và ghép chúng theo **vị trí**:

```tsx
function Profile({ userId }: { userId?: string }) {
  const [tab, setTab] = useState('posts');      // hook #1
  if (!userId) return <p>Not signed in</p>;     // return sớm...
  const [user, setUser] = useState<User>();     // hook #2, chỉ thỉnh thoảng mới chạy!
  ...
}
```

Khi thiếu `userId`, chỉ một hook chạy; khi có, hai hook chạy. Danh sách của React không còn khớp, và nó ném lỗi "Rendered more hooks than during the previous render", hoặc tệ hơn, đưa nhầm state cho hook khác.

### Cách sửa

Chuyển hook lên trên mọi lệnh return sớm, và đặt điều kiện **bên trong** hook:

```tsx
function Profile({ userId }: { userId?: string }) {
  const [tab, setTab] = useState('posts');
  const user = useUser(userId);               // hook tự xử lý trường hợp thiếu id
  if (!userId) return <p>Not signed in</p>;
  ...
}

useEffect(() => {
  if (!query) return;                         // điều kiện nằm trong effect
  search(query);
}, [query]);
```

Nếu cả một phần cần các hook khác nhau, hãy tách nó thành component riêng và render có điều kiện: `{userId && <UserDetails id={userId} />}`.

### Công cụ

`eslint-plugin-react-hooks` áp dụng các quy tắc này và kiểm tra dependency của effect (`exhaustive-deps`). Hãy luôn bật nó; phần lớn lỗi hook mà nó báo là lỗi thật.

### `use`

`use(promise)` / `use(context)` của React 19 là ngoại lệ: nó có thể được gọi trong điều kiện. Các hook khác vẫn tuân theo quy tắc.

# Common mistakes

- Gọi `useState` hoặc `useEffect` sau lệnh return sớm.
- Đặt hook trong `if` hoặc vòng lặp.
- Gọi hook bên trong event handler.
- Đặt tên một hàm phụ là `useSomething` dù nó không dùng hook, hoặc gọi hook từ hàm không đặt tên `use...`.
- Tắt quy tắc lint thay vì sửa nguyên nhân.

# In practice

Quy tắc lint bắt được phần lớn vi phạm, nhưng người phỏng vấn hỏi vì sao có các quy tắc đó. "React theo dõi hook theo thứ tự gọi" là câu trả lời họ muốn nghe.

# Question: roh-why
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Vì sao không được gọi `useState` bên trong câu lệnh `if`?

## Answer
React không nhận diện hook theo tên hay biến. Với mỗi instance component, nó giữ một danh sách state của hook có thứ tự và, ở mỗi lần render, phân phát các phần tử theo thứ tự các hook được gọi. Nếu một hook nằm trong điều kiện, nó có thể chạy ở lần render này mà không chạy ở lần sau, khiến mọi hook phía sau lệch vị trí và nhận nhầm state của hook khác, hoặc React phát hiện số lượng hook khác đi và ném lỗi. Giữ hook ở cấp cao nhất đảm bảo cùng thứ tự ở mọi lần render. Điều kiện nên nằm bên trong hook, như bên trong effect, hoặc trong một component riêng được render có điều kiện.

## Key points
- Hook được ghép theo thứ tự gọi
- Gọi có điều kiện làm lệch các hook phía sau
- State sai hoặc lỗi bị ném ra
- Đặt điều kiện trong hook hoặc tách component

## Why it matters
Kiểm tra bạn hiểu hook hoạt động thế nào, không chỉ thuộc quy tắc.

# Question: roh-early
intent: CodeAnalysis
format: SingleChoice
difficulty: 2
parent: roh-why

## Prompt
Phiên bản nào tuân theo quy tắc của hook?

## Choices
- [ ] `if (!items.length) return null; const total = useMemo(() => sum(items), [items]);` :: Hook chỉ chạy khi có items.
- [x] `const total = useMemo(() => sum(items), [items]); if (!items.length) return null;` :: Hook chạy ở mọi lần render, trước lệnh return sớm.
- [ ] `items.forEach(i => useEffect(() => log(i), [i]));` :: Hook trong vòng lặp có số lượng thay đổi.

## Answer
Hook phải chạy ở mọi lần render theo cùng thứ tự, nên `useMemo` phải đứng trước lệnh return sớm. Hook đặt sau một lệnh return có điều kiện, hoặc trong vòng lặp, sẽ phá vỡ thứ tự.

## Key points
- Hook đặt trước lệnh return sớm
- Không đặt hook trong vòng lặp

## Why it matters
Một vi phạm thực tế hay gặp.
