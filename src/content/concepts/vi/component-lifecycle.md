---
summary: Một component mount khi xuất hiện lần đầu, render lại khi state, props hoặc context thay đổi, và unmount khi bị gỡ bỏ. Component cha render lại thì các component con cũng render lại. Effect chạy sau commit, và cleanup của nó chạy trước effect kế tiếp và khi unmount.
---

# Lesson

### Ba giai đoạn

1. **Mount**: component xuất hiện lần đầu; state được khởi tạo.
2. **Update**: nó render lại.
3. **Unmount**: nó bị gỡ bỏ; state của nó bị huỷ.

### Điều gì gây ra re-render

- **State** của nó thay đổi (`setState` với giá trị khác).
- **Component cha render lại**: mặc định, mọi component con đều render lại, kể cả khi props không đổi.
- Một **context** mà nó đọc thay đổi.

Props thay đổi thực chất là do component cha render lại. Re-render nghĩa là React gọi lại hàm của bạn và so sánh kết quả; DOM chỉ bị chạm vào ở những chỗ output khác đi.

### Render và commit

Mỗi lần cập nhật có hai bước:

1. **Render**: React gọi các component để tính giao diện mới. Bước này phải **thuần**: không fetch, không subscribe, không sửa DOM.
2. **Commit**: React áp dụng các khác biệt vào DOM, rồi chạy effect.

```tsx
function Clock() {
  const [now, setNow] = useState(new Date());
  useEffect(() => {                                  // chạy sau khi mount
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);                  // chạy khi unmount
  }, []);
  return <time>{now.toLocaleTimeString()}</time>;
}
```

### Thời điểm chạy effect

- Effect chạy sau lần commit mà nó xuất hiện.
- Có dependency thì nó chạy lại sau những lần render mà dependency thay đổi; **cleanup của lần chạy trước diễn ra trước**.
- Khi unmount, cleanup cuối cùng được chạy.
- Ở môi trường development, **Strict Mode** mount, unmount rồi mount lại để lộ ra những cleanup bị thiếu. Điều này không xảy ra ở production.

### Danh tính và state

React giữ state theo **vị trí của component trong cây** và kiểu của nó. Render một kiểu component khác ở cùng vị trí, hoặc đổi `key` của nó, sẽ reset state. Đó là lý do `key={userId}` trên một form sẽ reset form khi chuyển người dùng.

### Tương đương với class component

Code cũ dùng `componentDidMount`, `componentDidUpdate` và `componentWillUnmount`; `useEffect` kèm cleanup bao quát các trường hợp này.

# Common mistakes

- Nghĩ rằng component con chỉ render lại khi props thay đổi.
- Đặt side effect trong thân hàm render.
- Thiếu cleanup cho interval, subscription và event listener.
- Bối rối khi Strict Mode chạy effect hai lần ở development.
- Mong state còn giữ khi kiểu component hoặc key thay đổi.

# In practice

Hiểu khi nào render xảy ra giải thích được phần lớn câu hỏi về hiệu năng và nhiều lỗi. Người phỏng vấn rất hay hỏi "khi nào một component render lại?".

# Question: lc-rerender
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Khi nào một function component React render lại? Nó có render lại nếu props không đổi không?

## Answer
Một component render lại khi state của chính nó thay đổi, khi context nó đọc thay đổi, hoặc khi component cha render lại. Mặc định, khi cha render lại thì mọi component con đều render lại dù props giống hệt, vì React gọi lại từng hàm con để tính output mới. Render lại không có nghĩa là DOM được cập nhật: React so sánh output mới với output trước và chỉ commit phần khác biệt. Để bỏ qua việc render lại một component con khi props không đổi, bọc nó trong `React.memo` và giữ props ổn định về tham chiếu, nhưng đó là tối ưu hoá chỉ nên dùng khi profiling cho thấy có vấn đề.

## Key points
- State của chính nó thay đổi
- Context thay đổi
- Cha render lại thì con render lại bất kể props
- Render lại không phải là cập nhật DOM
- React.memo để bỏ qua khi props bằng nhau

## Why it matters
Một câu hỏi cốt lõi về mô hình của React.

# Question: lc-strict
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Ở development, một `useEffect` với mảng dependency rỗng log "connected" hai lần. Ở production nó chỉ log một lần. Vì sao?

## Choices
- [ ] Mảng dependency bị bỏ qua ở development :: Nó vẫn được tôn trọng.
- [x] React Strict Mode cố ý mount, unmount rồi mount lại component ở development để lộ ra cleanup bị thiếu :: Thêm cleanup để ngắt kết nối; khi đó việc chạy hai lần là vô hại.
- [ ] Component được render hai lần trên trang :: Nó chỉ xuất hiện một lần.

## Answer
Strict Mode chạy effect, cleanup của nó, rồi effect lần nữa, chỉ ở development. Effect có cleanup đúng sẽ hoạt động bình thường; việc chạy hai lần làm lộ ra những effect rò rỉ kết nối hay subscription.

## Key points
- Strict Mode gọi effect hai lần ở development
- Cleanup khiến điều đó vô hại

## Why it matters
Một điều gây bối rối thường gặp với người mới học React.
