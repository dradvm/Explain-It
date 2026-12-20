---
summary: Lấy dữ liệu trong React nghĩa là xử lý trạng thái đang tải, lỗi và rỗng, huỷ hoặc bỏ qua response đã cũ, và lưu đệm kết quả. Bạn có thể làm bằng useEffect với AbortController, nhưng thư viện như TanStack Query lo bộ đệm, thử lại và tải lại giúp bạn.
---

# Lesson

### Dùng useEffect

```tsx
function OrderList({ customerId }: { customerId: string }) {
  const [state, setState] = useState<
    { status: 'loading' } | { status: 'error'; message: string } | { status: 'success'; orders: Order[] }
  >({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();
    setState({ status: 'loading' });
    fetch(`/api/customers/${customerId}/orders`, { signal: controller.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch không reject khi 404/500
        return res.json() as Promise<Order[]>;
      })
      .then((orders) => setState({ status: 'success', orders }))
      .catch((err) => {
        if (err.name !== 'AbortError') setState({ status: 'error', message: 'Could not load orders.' });
      });
    return () => controller.abort();                           // huỷ khi id thay đổi hoặc khi unmount
  }, [customerId]);

  if (state.status === 'loading') return <Spinner />;
  if (state.status === 'error') return <p role="alert">{state.message}</p>;
  if (state.orders.length === 0) return <p>No orders yet.</p>;
  return <ul>{state.orders.map((o) => <li key={o.id}>#{o.id}</li>)}</ul>;
}
```

Những chi tiết quan trọng:

- `fetch` chỉ reject khi lỗi mạng; **hãy kiểm tra `res.ok`**.
- **Race condition**: nếu `customerId` thay đổi nhanh, một response cũ có thể đến sau cùng và ghi đè response mới. Huỷ request (hoặc dùng cờ `ignore`) trong cleanup sẽ ngăn điều đó.
- Xử lý các trạng thái **đang tải, lỗi và rỗng**, không chỉ thành công.

### Dùng TanStack Query

```tsx
const { data, isPending, isError, refetch } = useQuery({
  queryKey: ['orders', customerId],
  queryFn: ({ signal }) => api.getOrders(customerId, signal),
});

const mutation = useMutation({
  mutationFn: api.cancelOrder,
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['orders', customerId] }),
});
```

Nó cung cấp bộ đệm theo key, gộp các request giống nhau, tải lại ngầm, thử lại, kiểm soát thời gian dữ liệu được coi là còn mới, và vô hiệu hoá sau khi thay đổi dữ liệu. Đó là rất nhiều code mà nếu không bạn phải tự viết và tự debug.

### Thực hành tốt khác

- Đặt các lời gọi API trong một module nhỏ (`api.getOrders`), không rải rác khắp các component.
- Hiển thị dữ liệu cũ trong lúc tải lại thay vì một spinner trống.
- Tránh **waterfall** request: chạy song song các request độc lập.
- Trong các framework như Next.js, dữ liệu thường được lấy ở phía server.

# Common mistakes

- Không kiểm tra `res.ok`, coi trang lỗi 500 là dữ liệu.
- Không có cleanup, khiến response cũ ghi đè response mới.
- Chỉ xử lý trạng thái thành công.
- Viết chính hàm effect thành `async` (nó phải trả về cleanup hoặc không gì cả, không phải promise).
- Lấy cùng một dữ liệu ở nhiều component mà không có bộ đệm.

# In practice

Người phỏng vấn hay yêu cầu bạn lấy và hiển thị một danh sách trong bài live coding. Xử lý trạng thái đang tải, lỗi, kết quả rỗng và huỷ request sẽ giúp bạn nổi bật; nhắc đến TanStack Query cho thấy bạn biết thực tế làm việc.

# Question: df-race
intent: Debugging
format: OpenEnded
difficulty: 3

## Prompt
Một ô tìm kiếm lấy kết quả trong `useEffect` mỗi khi `query` thay đổi. Người dùng báo rằng gõ "phone" đôi khi lại hiện kết quả của "ph". Vì sao, và bạn sửa thế nào?

## Answer
Đây là race condition. Mỗi lần gõ phím bắt đầu một request, và response có thể về không theo thứ tự: request chậm hơn cho "ph" có thể xong sau request cho "phone" và ghi đè kết quả mới bằng `setResults`. Cách sửa là để effect bỏ qua hoặc huỷ request đã lỗi thời trong cleanup: tạo `AbortController` trong effect, truyền signal của nó vào `fetch`, và gọi `controller.abort()` trong cleanup, bỏ qua lỗi `AbortError` phát sinh; hoặc dùng cờ `ignore` được đặt thành true trong cleanup và kiểm tra trước khi set state. Debounce từ khoá giúp giảm số request, và thư viện như TanStack Query lưu kết quả theo key của query nên tránh được vấn đề này.

## Key points
- Response về không theo thứ tự
- Response cũ ghi đè state mới
- Huỷ hoặc bỏ qua trong cleanup của effect
- Debounce và thư viện query giúp ích

## Why it matters
Một lỗi thật kiểm tra hiểu biết sâu về effect.

# Question: df-ok
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
`fetch('/api/orders').then(r => r.json()).then(setOrders).catch(() => setError('Failed'))`. Server trả về `500` với body JSON `{ "error": "Internal" }`. Điều gì xảy ra?

## Choices
- [ ] Khối catch chạy và hiển thị "Failed" :: `fetch` chỉ reject khi lỗi mạng.
- [x] `setOrders` nhận `{ error: "Internal" }`, và component có thể sập khi cố map qua nó :: Hãy kiểm tra `r.ok` và ném lỗi với các mã trạng thái không thành công.
- [ ] `r.json()` ném lỗi vì mã trạng thái là 500 :: Việc parse vẫn chạy nếu body là JSON hợp lệ.

## Answer
`fetch` resolve với mọi response HTTP, kể cả 4xx và 5xx. Body lỗi bị coi như danh sách đơn hàng. Luôn kiểm tra `response.ok` (hoặc mã trạng thái) trước khi dùng dữ liệu.

## Key points
- fetch resolve khi có lỗi HTTP
- Kiểm tra response.ok

## Why it matters
Một thiếu sót rất phổ biến trong code dùng fetch.
