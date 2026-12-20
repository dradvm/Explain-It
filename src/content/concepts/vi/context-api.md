---
summary: Context cho phép một component cung cấp một giá trị mà bất kỳ component con cháu nào cũng đọc được, không cần truyền props qua từng cấp. Nó phù hợp với các giá trị toàn ứng dụng, ít thay đổi như người dùng hiện tại hay theme; nó không thay thế được mọi cách quản lý state.
---

# Lesson

Khi nhiều component ở các độ sâu khác nhau cần cùng một giá trị, việc truyền nó qua mọi component trung gian (**prop drilling**) trở nên rườm rà. **Context** cung cấp giá trị đó trực tiếp:

```tsx
type Theme = "light" | "dark";
const ThemeContext = createContext<{ theme: Theme; toggle: () => void } | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("light");
  const toggle = () => setTheme(t => (t === "light" ? "dark" : "light"));
  return <ThemeContext.Provider value={{ theme, toggle }}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used inside ThemeProvider");
  return ctx;
}
```

```tsx
function Header() {
  const { theme, toggle } = useTheme();   // không cần props
  return <button onClick={toggle}>Theme: {theme}</button>;
}
```

### Trường hợp nên dùng

- Người dùng hiện tại và trạng thái đăng nhập.
- Theme hoặc ngôn ngữ.
- Giá trị mà một thư viện component chia sẻ cho các phần của nó.

### Cần biết

- **Re-render:** khi giá trị của provider thay đổi, mọi component dùng context đó đều render lại. Đặt dữ liệu thay đổi thường xuyên, như chữ đang gõ, vào một context lớn dùng chung có thể khiến cả ứng dụng render lại.
- Một object mới trong `value={{ ... }}` ở mỗi lần render cũng bị tính là thay đổi. Hãy memo nó bằng `useMemo` khi cần, hoặc tách context theo tần suất thay đổi.
- Context **truyền** dữ liệu; nó không quản lý dữ liệu. State vẫn nằm trong một component (`useState`/`useReducer`) bên trong provider.

### Phương án thay thế

- **Composition:** truyền component qua `children` để các tầng trung gian không cần biết dữ liệu.
- **Thư viện server state** (TanStack Query, SWR) cho dữ liệu lấy từ API, có bộ đệm.
- **Thư viện state** (Redux Toolkit, Zustand) cho state phía client lớn, thay đổi thường xuyên.

# Common mistakes

- Đặt toàn bộ state của ứng dụng vào một context khổng lồ.
- Dùng context cho dữ liệu chỉ một hai component gần nhau cần.
- Quên provider và nhận giá trị mặc định (thường là `null`).
- Coi context là giải pháp quản lý state đầy đủ.

# In practice

Phần lớn ứng dụng dùng vài context: xác thực, theme, có thể là hệ thống toast hay thông báo. Dữ liệu server thường được xử lý tốt hơn bằng thư viện fetching, và state cục bộ thì để ở cục bộ.

# Question: ctx-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
React Context giải quyết vấn đề gì, và khi nào không nên dùng nó?

## Answer
Context giải quyết prop drilling: truyền một giá trị qua nhiều component trung gian không dùng tới nó, chỉ để một component lồng sâu đọc được. Một provider cung cấp giá trị, và bất kỳ component con cháu nào cũng đọc được bằng `useContext`, bất kể độ sâu. Nó phù hợp với giá trị toàn ứng dụng ít thay đổi, như người dùng hiện tại, theme hay ngôn ngữ. Tôi tránh dùng nó cho dữ liệu chỉ vài component gần nhau dùng chung, khi đưa state lên cha đơn giản hơn, và cho giá trị thay đổi thường xuyên trong một context được dùng rộng rãi, vì mọi nơi dùng đều render lại mỗi khi giá trị đổi. Context chỉ truyền dữ liệu; với state client phức tạp hoặc dữ liệu server cần bộ đệm, thư viện state hoặc thư viện data-fetching thường phù hợp hơn.

## Key points
- Giải quyết prop drilling
- Provider cộng với useContext
- Phù hợp cho người dùng, theme, ngôn ngữ
- Chi phí render lại với giá trị thay đổi thường xuyên
- Không phải giải pháp quản lý state đầy đủ

## Why it matters
Một câu hỏi phỏng vấn React tiêu chuẩn, thường đi kèm "Context hay Redux".

# Question: ctx-rerender
intent: Debugging
format: SingleChoice
difficulty: 3
parent: ctx-explain

## Prompt
Một `AppContext` chứa người dùng, theme và chữ hiện tại trong ô tìm kiếm. Gõ vào ô tìm kiếm khiến cả ứng dụng có cảm giác ì ạch. Nguyên nhân khả dĩ nhất là gì?

## Choices
- [ ] Giá trị context bị sao chép sâu ở mỗi lần gõ phím :: Context truyền tham chiếu; nó không sao chép sâu.
- [x] Mỗi lần gõ phím làm giá trị context thay đổi, nên mọi component dùng `AppContext` đều render lại :: Dữ liệu thay đổi thường xuyên trong một context dùng rộng rãi sẽ làm mọi nơi dùng render lại.
- [ ] `useContext` gửi request mạng :: Nó chỉ đọc giá trị của provider gần nhất.

## Answer
Mỗi lần gõ phím làm giá trị của provider thay đổi, và mọi component gọi `useContext(AppContext)` đều render lại, kể cả khi nó chỉ cần người dùng hay theme. Hãy giữ chữ tìm kiếm trong state cục bộ gần ô tìm kiếm, hoặc tách nó ra một context riêng để chỉ những component cần mới render lại.

## Key points
- Context thay đổi làm mọi nơi dùng render lại
- Giữ state thay đổi nhanh ở cục bộ hoặc tách context

## Why it matters
Một cạm bẫy hiệu năng thực tế của context.
