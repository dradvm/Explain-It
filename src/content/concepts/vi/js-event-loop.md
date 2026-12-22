---
summary: JavaScript chạy code của bạn trên một luồng. Việc chậm như gọi mạng diễn ra bên ngoài luồng đó, và event loop chạy các callback khi code hiện tại đã xong, trong đó callback của promise luôn chạy trước timer.
---

# Lesson

### Một luồng, không đứng chờ

JavaScript trong một tab trình duyệt chạy trên một luồng chính, luồng này cũng lo việc click và vẽ giao diện. Nếu một hàm mất hai giây, trang đứng hình hai giây.

Vì vậy việc chậm không được làm bằng cách đứng chờ. `fetch` nhờ trình duyệt gửi request, code của bạn chạy tiếp, và một callback sẽ chạy khi có kết quả.

### Event loop hoạt động thế nào

1. Chạy code hiện tại đến khi **call stack** trống.
2. Chạy **tất cả** **microtask** đang chờ: callback của promise và phần code sau `await`.
3. Trình duyệt có thể vẽ lại trang.
4. Lấy **một** **task**: một timer, một cú click hoặc một sự kiện mạng. Rồi quay lại bước 2.

```js
console.log('A');
setTimeout(() => console.log('B'), 0);
Promise.resolve().then(() => console.log('C'));
console.log('D');
// A D C B
```

`A` và `D` là code thường nên chạy trước. `C` là microtask, `B` là task. `setTimeout(..., 0)` nghĩa là "sớm nhất có thể sau công việc hiện tại", không phải "ngay bây giờ".

### Promise

**Promise** đại diện cho một kết quả sẽ có sau. Ban đầu nó *pending*, sau đó hoặc *fulfilled* với một giá trị, hoặc *rejected* với một lỗi, và không bao giờ đổi nữa.

```js
async function loadOrder(id) {
  const res = await fetch(`/api/orders/${id}`);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);   // fetch không reject khi gặp 404 hay 500
  return res.json();
}
```

`await` tạm dừng **hàm này**, không phải cả luồng. Code khác vẫn chạy. Hàm `async` luôn trả về một promise.

### Lần lượt, hay cùng lúc

```js
const user = await getUser();         // lời gọi thứ hai chỉ bắt đầu
const orders = await getOrders();     // khi lời gọi đầu đã xong

const [u, o] = await Promise.all([getUser(), getOrders()]);   // cả hai bắt đầu ngay
```

Dùng `Promise.all` khi các lời gọi không phụ thuộc nhau. Nó reject ngay khi có một cái lỗi. `Promise.allSettled` chờ tất cả và báo kết quả của từng cái.

### So với C#

Cú pháp trông giống nhau, nhưng trong ASP.NET Core phần code sau `await` có thể chạy tiếp trên một luồng khác của pool. Trong JavaScript nó luôn quay về đúng luồng đó. Hai đoạn JavaScript không bao giờ chạy cùng một thời điểm, dù chúng vẫn có thể xen kẽ nhau tại mỗi `await`.

# Common mistakes

- Quên `await`, rồi dùng promise như thể nó là giá trị.
- Await từng lời gọi độc lập một, khiến thời gian chờ cộng dồn.
- Dùng `await` trong `forEach`. Nó không chờ; hãy dùng `for...of` hoặc `Promise.all` với `map`.
- Nghĩ rằng `fetch` ném lỗi khi response là 500.
- Nghĩ rằng `async` đưa việc tính toán nặng ra khỏi luồng chính. Không; Web Worker mới làm được.

# In practice

Khi trang như bị đứng hình, hãy tìm đoạn code đồng bộ chạy lâu. Khi dữ liệu hiện ra sai thứ tự, hãy tìm các lời gọi chồng lên nhau. Event loop giải thích được cả hai.

# Question: loop-order
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Đoạn này in ra theo thứ tự nào?

```js
console.log(1);
setTimeout(() => console.log(2), 0);
Promise.resolve().then(() => console.log(3));
(async () => {
  console.log(4);
  await null;
  console.log(5);
})();
console.log(6);
```

## Choices
- [ ] `1 2 3 4 5 6` :: Callback không bao giờ chen ngang đoạn code đang chạy.
- [x] `1 4 6 3 5 2` :: Code thường chạy trước, gồm cả phần đầu của hàm async, rồi đến các microtask theo thứ tự, cuối cùng là timer.
- [ ] `1 6 4 3 5 2` :: Hàm async chạy ngay cho đến `await` đầu tiên, nên 4 ra trước 6.

## Answer
Kết quả là 1 4 6 3 5 2. Đầu tiên code đồng bộ chạy: 1, rồi 4, vì hàm async chạy bình thường cho đến `await` đầu tiên, rồi 6. Tiếp theo là các microtask theo thứ tự được thêm vào: 3, rồi 5. Timer là một task, nên 2 ra cuối cùng, dù độ trễ là 0.

## Key points
- Code đồng bộ chạy trước
- Hàm async là đồng bộ cho đến await đầu tiên
- Microtask chạy trước task kế tiếp
- Timer chạy cuối

## Why it matters
Câu hỏi đoán kết quả JavaScript phổ biến nhất.

# Question: loop-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
JavaScript chỉ có một luồng. Vậy làm sao trang vừa tải dữ liệu từ API vừa phản hồi được cú click?

## Answer
Luồng JavaScript không làm việc mạng. `fetch` giao request cho trình duyệt và trả về một promise ngay, nên hàm của tôi tạm dừng ở `await` và luồng được rảnh. Event loop khi đó xử lý việc khác, như click và vẽ giao diện. Khi response về, phần còn lại của hàm được xếp hàng thành microtask và chạy khi call stack trống. Cách này hiệu quả với việc chờ, không phải với việc tính toán. Nếu tôi sắp xếp một triệu phần tử trong vòng lặp, luồng bị bận và trang đứng hình, kể cả trong hàm async. Khi đó tôi sẽ giảm khối lượng việc, chia nhỏ ra, hoặc dùng Web Worker.

## Key points
- Trình duyệt làm việc mạng
- await tạm dừng hàm, không dừng luồng
- Event loop chạy callback khi stack trống
- Tính toán nặng vẫn chặn luồng

## Why it matters
Cho thấy bạn hình dung đúng cơ chế, chứ không chỉ nói "async giúp nhanh hơn".

# Question: loop-foreach
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Đoạn này in "done" trước khi có đơn hàng nào được lưu. Vì sao, và sửa thế nào?

```js
orders.forEach(async (order) => {
  await saveOrder(order);
});
console.log('done');
```

## Answer
`forEach` gọi hàm cho từng đơn hàng và bỏ qua giá trị trả về. Mỗi callback async trả về một promise ngay tại `await` đầu tiên, nên vòng lặp kết thúc tức thì và "done" được in ra khi việc lưu vẫn đang chạy. Nếu một lần lưu bị lỗi, rejection đó cũng không được xử lý. Nếu thứ tự quan trọng, hoặc tôi không muốn làm server quá tải, tôi dùng `for (const order of orders) { await saveOrder(order); }`. Nếu các lần lưu độc lập, tôi dùng `await Promise.all(orders.map(saveOrder))`, cách này khởi động chúng cùng lúc và cho phép tôi bắt lỗi. Với danh sách rất dài, tôi sẽ giới hạn số lượng chạy cùng lúc.

## Key points
- forEach bỏ qua promise được trả về
- Lỗi trở thành unhandled rejection
- for...of chạy lần lượt
- Promise.all với map chạy cùng lúc

## Why it matters
Bug này phổ biến trong code thật và hay bị bỏ sót khi review.
