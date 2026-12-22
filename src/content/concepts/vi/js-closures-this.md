---
summary: Closure là hàm nhớ được các biến xung quanh nơi nó được viết ra. Còn this thì khác: với hàm thường, giá trị của nó tuỳ vào cách hàm được gọi, trong khi arrow function lấy this từ đoạn code bao quanh.
---

# Lesson

### Closure

Một hàm vẫn truy cập được các biến của scope nơi nó được **tạo ra**, kể cả sau khi hàm bên ngoài đã trả về.

```js
function createCounter() {
  let count = 0;                 // riêng tư: bên ngoài không chạm vào được
  return {
    increment: () => ++count,
    value: () => count,
  };
}

const a = createCounter();
const b = createCounter();
a.increment();
a.increment();
console.log(a.value(), b.value());   // 2 0: mỗi lần gọi tạo ra một count riêng
```

Closure giữ chính **biến đó**, không phải bản sao giá trị của nó. Vì vậy `value()` thấy được count đã cập nhật.

Bạn vốn đã dùng closure trong event handler, `setTimeout`, callback của mảng và mọi component React.

### Vòng lặp kinh điển

```js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 3 3 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i), 0);   // 0 1 2
```

Với `var` chỉ có một `i` dùng chung cho mọi callback, và nó đã là 3 khi chúng chạy. Với `let`, mỗi vòng lặp có `i` riêng.

### `this` là gì

Với hàm thường, `this` do **lời gọi** quyết định:

| Lời gọi | `this` |
|---|---|
| `user.greet()` | `user`, object đứng trước dấu chấm |
| `greet()` | `undefined` trong strict mode và module, còn lại là object toàn cục |
| `greet.call(user)` | `user`, được chỉ định rõ |
| `new User()` | Object mới |

**Arrow function** không có `this` riêng. Nó dùng `this` của đoạn code bao quanh, và không gì thay đổi được điều đó.

### Mất `this`

```js
class Cart {
  items = ['book'];
  show() { console.log(this.items); }
}
const cart = new Cart();
cart.show();                      // ['book']
setTimeout(cart.show, 0);         // undefined: this không còn là cart
setTimeout(() => cart.show(), 0); // ['book']
```

Truyền `cart.show` nghĩa là chỉ đưa đi cái hàm, không kèm object. Sửa bằng cách bọc nó trong arrow function hoặc dùng `cart.show.bind(cart)`.

# Common mistakes

- Nghĩ rằng closure sao chép giá trị tại thời điểm hàm được tạo.
- Dùng arrow function làm method của object rồi trông đợi `this` là object đó.
- Truyền method làm callback mà không `bind` hay bọc lại.
- Vô tình giữ các object lớn trong bộ nhớ, vì một callback sống lâu vẫn tham chiếu đến chúng.

# In practice

Function component của React không dùng `this`, nhưng phụ thuộc vào closure. Mỗi lần render tạo ra các hàm mới nhìn thấy giá trị của **lần render đó**. Khi một timer hiện giá trị state cũ, bạn đã gặp stale closure.

# Question: clos-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Closure là gì? Cho ví dụ về lúc bạn sẽ dùng nó.

## Answer
Closure là một hàm đi cùng các biến của scope nơi nó được tạo ra. Nó vẫn dùng được các biến đó sau khi hàm bên ngoài đã kết thúc. Ví dụ, `createCounter` khai báo `let count = 0` và trả về một hàm tăng nó lên. Code bên ngoài không chạm trực tiếp vào `count` được, chỉ có thể qua hàm đó, nên closure cho tôi state riêng tư. Mỗi lần gọi `createCounter` tạo một `count` riêng. Hằng ngày tôi dùng closure trong event handler và timer, và trong React, nơi handler nhìn thấy props và state của lần render đã tạo ra nó. Nó giữ chính biến đó chứ không phải bản sao, nên thấy được các thay đổi về sau.

## Key points
- Hàm cùng các biến của scope bao quanh
- Vẫn hoạt động sau khi hàm ngoài đã trả về
- Tham chiếu đến biến, không phải bản sao
- Ứng dụng thật: state riêng tư, handler, React

## Why it matters
Closure giải thích rất nhiều bug React, nên người phỏng vấn dùng câu này để nhìn xuống bên dưới framework.

# Question: clos-loop
intent: CodeAnalysis
format: PredictOutput
difficulty: 2
parent: clos-explain

## Prompt
Đoạn này in ra gì?

```js
for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0);
}
```

## Choices
- [ ] `0 1 2` :: Đó là kết quả khi dùng `let`, vì nó tạo `i` mới cho mỗi vòng.
- [ ] `2 2 2` :: Vòng lặp chỉ kết thúc khi `i` lên đến 3.
- [x] `3 3 3` :: Cả ba callback dùng chung một `i`, và vòng lặp đã xong trước khi chúng chạy.

## Answer
Nó in số 3 ba lần. `var` tạo một biến duy nhất cho cả hàm, và các callback chạy sau khi vòng lặp kết thúc, lúc `i` là 3. Đổi `var` thành `let` thì mỗi vòng có biến riêng và in ra 0, 1, 2.

## Key points
- var: một biến dùng chung
- Timer chạy sau khi vòng lặp kết thúc
- let: biến mới cho mỗi vòng

## Why it matters
Một câu hỏi bao gồm cả scope, closure và event loop.

# Question: clos-this
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
`button.addEventListener('click', cart.checkout)` báo lỗi "Cannot read properties of undefined", nhưng gọi trực tiếp `cart.checkout()` thì chạy. Vì sao, và sửa thế nào?

## Answer
Với một method thường, `this` tuỳ vào cách gọi. Trong `cart.checkout()`, object trước dấu chấm là `cart`, nên `this` là giỏ hàng. Khi truyền `cart.checkout`, tôi chỉ truyền cái hàm. Về sau trình duyệt gọi nó với `this` là cái nút, nên `this.items` là undefined, và đọc thuộc tính trên đó sẽ lỗi. Tôi sẽ truyền một arrow function, `() => cart.checkout()`, hoặc bản đã bind, `cart.checkout.bind(cart)`. Nếu sau này cần gỡ listener, tôi giữ hàm trong một biến, vì `removeEventListener` cần đúng tham chiếu đó.

## Key points
- this tuỳ vào lời gọi, không phải nơi định nghĩa method
- Truyền method đi thì mất object của nó
- Sửa bằng arrow function hoặc bind
- Giữ tham chiếu để gỡ listener

## Why it matters
Một bug thật rất phổ biến, và cho thấy bạn giải thích được `this` chứ không chỉ đọc thuộc quy tắc.
