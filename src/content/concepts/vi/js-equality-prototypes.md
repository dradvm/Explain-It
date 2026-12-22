---
summary: Hãy dùng === vì == chuyển kiểu trước khi so sánh. Chỉ một danh sách ngắn các giá trị là falsy, object được so sánh theo tham chiếu, và class được xây trên prototype, chuỗi liên kết mà JavaScript lần theo để tìm thuộc tính.
---

# Lesson

### `===` và `==`

`===` chỉ đúng khi cả kiểu lẫn giá trị đều khớp. `==` chuyển đổi giá trị trước, theo những quy tắc ít ai nhớ hết.

```js
1 === '1'           // false
1 == '1'            // true: chuỗi được đổi thành số
0 == ''             // true
null == undefined   // true
NaN === NaN         // false: hãy dùng Number.isNaN(value)
```

Hãy dùng `===` ở mọi nơi. Ngoại lệ phổ biến duy nhất là `value == null`, kiểm tra `null` và `undefined` cùng lúc.

### Truthy và falsy

Trong một điều kiện, mọi giá trị đều được tính là đúng hoặc sai. Các giá trị **falsy** là:

`false`, `0`, `-0`, `0n`, `''`, `null`, `undefined`, `NaN`

Mọi thứ còn lại là **truthy**, kể cả `'0'`, `'false'`, `[]` và `{}`.

Điều này quan trọng khi đặt giá trị mặc định:

```js
const a = 0 || 10;   // 10: 0 là falsy nên giá trị thật bị mất
const b = 0 ?? 10;   // 0: ?? chỉ thay thế null và undefined
```

Dùng `??` cho giá trị mặc định khi `0` hoặc chuỗi rỗng là hợp lệ, và `?.` để đọc xuyên qua thứ có thể không tồn tại: `user?.address?.city`.

### Object được so sánh theo tham chiếu

```js
({ id: 1 }) === ({ id: 1 })   // false: hai object khác nhau
const x = { id: 1 };
const y = x;
x === y                   // true: cùng một object
```

React so sánh state và dependency theo cách tương tự, bằng `Object.is`. Đó là lý do bạn tạo mảng hoặc object mới thay vì sửa cái cũ.

### `null` và `undefined`

`undefined` nghĩa là "chưa có giá trị nào được đưa": thiếu thuộc tính hoặc tham số. `null` nghĩa là "cố ý để trống". Vì lý do lịch sử, `typeof null` là `'object'`, và `typeof []` cũng vậy, nên hãy dùng `Array.isArray(value)`.

### Prototype

Mọi object có một liên kết đến object khác, gọi là **prototype** của nó. Khi bạn đọc một thuộc tính mà object không có, JavaScript lần theo liên kết đó, rồi liên kết kế tiếp, cho đến khi tìm thấy hoặc gặp `null`.

```js
class Animal {
  speak() { return 'sound'; }
}
class Dog extends Animal {}

const d = new Dog();
d.speak();                                   // tìm thấy trên Animal.prototype
Object.hasOwn(d, 'speak');                   // false: nó không nằm trên chính d
Object.getPrototypeOf(d) === Dog.prototype;  // true
```

`class` là cách viết gọn hơn cho cơ chế này. Một method chỉ tồn tại một lần, trên prototype, và mọi instance dùng chung. Trong C#, class là một bản mô tả cố định cho trình biên dịch. Trong JavaScript, prototype là một object bình thường tồn tại khi chương trình chạy.

# Common mistakes

- Dùng `if (count)` để kiểm tra `count` có tồn tại không, sẽ sai khi nó bằng 0.
- Dùng `||` cho giá trị mặc định khi 0 hoặc chuỗi rỗng là hợp lệ.
- So sánh hai object hoặc mảng bằng `===` và tưởng nó so nội dung.
- Thêm method vào prototype có sẵn như `Array.prototype`, có thể làm hỏng code khác.

# In practice

Quy tắc lint như `eqeqeq` sẽ bắt được `==`. Bug bạn gặp nhiều nhất là số 0 falsy: giá tiền, số lượng hoặc chỉ số trang bằng 0 bị coi là "không có".

# Question: coer-equal
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
`==` và `===` trong JavaScript khác nhau thế nào?

## Answer
`===` so sánh mà không chuyển đổi: khác kiểu thì không bao giờ bằng nhau. `==` chuyển đổi hai vế trước, nên `1 == '1'` và `0 == ''` đều đúng, và điều đó che giấu bug. Tôi dùng `===` ở mọi nơi. Chỗ `==` duy nhất tôi chấp nhận là `value == null`, cách viết ngắn để kiểm tra cả `null` lẫn `undefined`. Với cả hai toán tử, object được so theo tham chiếu, nên hai object cùng nội dung vẫn không bằng nhau. `NaN` không bằng chính nó, nên tôi dùng `Number.isNaN`.

## Key points
- === không chuyển đổi, == có
- Một ví dụ == gây bất ngờ
- Object so theo tham chiếu ở cả hai
- Mặc định ===, ngoại lệ là == null

## Why it matters
Một câu ngắn, nơi một ví dụ hay tạo ra khác biệt giữa các ứng viên.

# Question: coer-zero
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Một form cho phép giảm giá từ 0 đến 50. Dòng này chỉ nên dùng 10 khi không có mức giảm nào được nhập, nhưng khách có mức giảm 0 lại nhận 10: `const discount = input.discount || 10;` Cách sửa tốt nhất là gì?

## Choices
- [ ] `input.discount == false ? 10 : input.discount` :: `0 == false` là đúng, nên bug vẫn còn.
- [x] `input.discount ?? 10` :: Đúng. Nó chỉ dùng 10 cho `null` và `undefined`, và giữ lại 0.
- [ ] `input.discount && 10` :: Cách này trả về 10 cho mọi mức giảm khác 0.

## Answer
`||` thay thế mọi giá trị falsy, mà 0 là falsy. `??` chỉ thay thế `null` và `undefined`, nên số 0 thật được giữ lại.

## Key points
- 0 là falsy
- Toán tử or thay thế mọi giá trị falsy
- ?? chỉ thay thế null và undefined

## Why it matters
Một toán tử nhỏ gây sai giá ở những cửa hàng thật.

# Question: coer-proto
intent: Conceptual
format: OpenEnded
difficulty: 3

## Prompt
Kế thừa trong JavaScript hoạt động thế nào? `class` có giống trong C# không?

## Answer
JavaScript dùng prototype. Mỗi object có một liên kết đến object prototype. Khi tôi đọc một thuộc tính không có trên chính object đó, engine lần theo chuỗi này cho đến khi tìm thấy hoặc gặp `null`. Với `class Dog extends Animal`, một instance liên kết đến `Dog.prototype`, rồi `Dog.prototype` liên kết đến `Animal.prototype`, nên `dog.speak()` được tìm thấy ở lớp cha. Cú pháp `class` trông giống C#, nhưng bên dưới, method là thuộc tính của một object tồn tại lúc chạy và thậm chí có thể bị thay đổi. Trong C#, kiểu được cố định lúc biên dịch và trình biên dịch kiểm tra nó. Ở cả hai ngôn ngữ, method được dùng chung chứ không sao chép vào từng instance.

## Key points
- Object liên kết đến một object prototype
- Tra cứu thuộc tính đi theo chuỗi
- class là cú pháp đặt trên prototype
- Một object lúc chạy, khác với kiểu lúc biên dịch của C#

## Why it matters
Hữu ích cho ứng viên biết C# và cần chứng tỏ mình hiểu chính JavaScript.
