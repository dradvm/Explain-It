---
summary: useEffect chạy side effect sau khi React render, đồng bộ một component với thứ gì đó bên ngoài React. Mảng dependency và cleanup của nó quyết định khi nào nó chạy và nó để lại gì.
---

# Lesson

Việc render của một component React phải là phép tính thuần từ props và state ra giao diện. Mọi thứ vươn ra bên ngoài, lấy dữ liệu, subscribe event, đặt timer, thay đổi `document.title`, đều là **side effect** và thuộc về `useEffect`.

```tsx
function OnlineStatus({ userId }: { userId: string }) {
  const [online, setOnline] = useState(false);

  useEffect(() => {
    const unsubscribe = presence.subscribe(userId, setOnline); // bắt đầu
    return () => unsubscribe();                                // dọn dẹp
  }, [userId]);

  return <span>{online ? 'Online' : 'Offline'}</span>;
}
```

### Mảng dependency

| Mảng | Effect chạy khi |
|---|---|
| không có | sau mọi lần render |
| `[]` | một lần, sau lần render đầu |
| `[userId]` | sau lần render đầu và mỗi khi `userId` thay đổi |

Liệt kê **mọi** giá trị từ component mà effect dùng. Bỏ sót một giá trị nghĩa là effect cứ dùng giá trị cũ.

### Cleanup

Hàm được trả về từ effect là **cleanup**. React chạy nó trước khi effect chạy lại và khi component unmount. Nó hoàn tác những gì effect đã bắt đầu: huỷ subscribe, xoá timer, huỷ request. Không có nó, một component đổi `userId` ba lần sẽ giữ ba subscription.

Đây là một ý tưởng chung, không phải đặc thù của React: thứ gì bạn lấy, bạn phải trả lại. Đó cũng là lý do C# có `using` và `Dispose`.

### Lấy dữ liệu an toàn

```tsx
useEffect(() => {
  const controller = new AbortController();
  fetch(`/api/products/${id}`, { signal: controller.signal })
    .then(r => r.json())
    .then(setProduct)
    .catch(() => { /* bị huỷ hoặc thất bại */ });
  return () => controller.abort(); // bỏ qua request cũ nếu id thay đổi
}, [id]);
```

Không có abort, một response chậm cho `id` cũ có thể về sau response mới hơn và ghi đè nó: một race condition.

### Khi nào không cần effect

Giá trị tính từ props hay state không cần effect: hãy tính chúng trong lúc render. Dùng effect cộng thêm state để "đồng bộ" chúng gây ra một lần render thừa và lỗi.

# Common mistakes

- Thiếu dependency, khiến effect dùng giá trị cũ.
- Không có cleanup cho subscription, timer hay request.
- Dùng effect để tính dữ liệu suy ra được, thứ có thể tính trong lúc render.
- Set state trong effect mà mảng dependency không đúng, gây vòng lặp vô hạn.

# In practice

Trong project thực tế, phần lớn việc lấy dữ liệu chuyển sang thư viện như TanStack Query, thứ lo bộ đệm, huỷ request và race condition. Bạn vẫn cần `useEffect` cho subscription, timer, và tích hợp code không phải React, và người phỏng vấn dùng nó để kiểm tra bạn có hiểu render và side effect không.

# Question: ue-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
`useEffect` dùng để làm gì, và mảng dependency kiểm soát điều gì?

## Answer
`useEffect` chạy side effect sau khi React render một component: những việc vươn ra ngoài quá trình render, như lấy dữ liệu, subscribe event, đặt timer hay cập nhật tiêu đề trang. Mảng dependency kiểm soát khi nào effect chạy lại: không có mảng thì nó chạy sau mọi lần render, mảng rỗng thì chỉ sau lần render đầu, còn có giá trị trong mảng thì chạy mỗi khi bất kỳ giá trị nào thay đổi. Mảng nên liệt kê mọi prop, state hay giá trị khác từ component mà effect dùng, nếu không effect có thể cứ dùng giá trị cũ.

## Key points
- Side effect sau khi render, không phải trong lúc render
- Không có mảng / mảng rỗng / các giá trị được liệt kê
- Liệt kê mọi giá trị effect dùng

## Why it matters
Câu hỏi về hook React được hỏi nhiều nhất.

# Question: ue-cleanup-bug
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Một component chat subscribe vào một phòng trong `useEffect` với dependency là `[roomId]`. Sau vài lần chuyển phòng, tin nhắn từ các phòng cũ vẫn xuất hiện. Thiếu gì?

## Answer
Effect không có hàm cleanup, nên mỗi lần `roomId` thay đổi lại thêm một subscription mới trong khi các subscription cũ vẫn hoạt động và tiếp tục gửi tin nhắn. Effect nên trả về một hàm huỷ subscribe khỏi phòng hiện tại. React chạy nó trước khi chạy lại effect cho phòng mới và khi component unmount, nên lúc nào cũng chỉ có một subscription hoạt động.

```tsx
useEffect(() => {
  const sub = chat.subscribe(roomId, addMessage);
  return () => sub.unsubscribe();
}, [roomId]);
```

## Key points
- Subscription cũ không bao giờ bị gỡ
- Trả về hàm cleanup từ effect
- Cleanup chạy trước effect kế tiếp và khi unmount

## Why it matters
Rò rỉ subscription và timer là lỗi `useEffect` thực tế phổ biến nhất.

# Question: ue-race
intent: Scenario
format: OpenEnded
difficulty: 3
parent: ue-cleanup-bug

## Prompt
Một trang sản phẩm lấy chi tiết trong `useEffect` khi `id` thay đổi. Người dùng click nhanh từ sản phẩm 1 sang sản phẩm 2, nhưng cuối cùng trang lại hiển thị chi tiết sản phẩm 1. Điều đó xảy ra thế nào, và bạn ngăn nó ra sao?

## Answer
Cả hai request đang chạy cùng lúc. Nếu response cho sản phẩm 1 về sau response cho sản phẩm 2, effect của sản phẩm 1 vẫn gọi `setProduct` và ghi đè dữ liệu mới hơn: một race condition. Cách sửa là huỷ hoặc bỏ qua response cũ trong cleanup: dùng `AbortController` và gọi `abort()` trong cleanup, hoặc đặt cờ `ignore` trong cleanup và bỏ qua `setProduct` khi cờ được bật. Khi `id` thay đổi, React chạy cleanup của effect cũ, nên response cũ không còn cập nhật được state. Thư viện dữ liệu như TanStack Query tự động xử lý việc này.

## Key points
- Response có thể về không theo thứ tự
- Effect cũ ghi đè state mới hơn
- Huỷ hoặc bỏ qua trong cleanup (AbortController hoặc cờ)
- Nêu phương án dùng thư viện

## Why it matters
Cho thấy bạn suy luận được về thời điểm bất đồng bộ trong code giao diện.
