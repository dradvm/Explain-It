---
summary: let và const sống trong một khối, còn var sống trong cả hàm. Mọi khai báo đều được hoisting, nhưng đọc let hoặc const trước dòng khai báo sẽ báo lỗi, và const bảo vệ biến chứ không bảo vệ object bên trong.
---

# Lesson

### Ba cách khai báo

| | `var` | `let` | `const` |
|---|---|---|---|
| Phạm vi | Hàm | Khối | Khối |
| Gán lại | Được | Được | Không |
| Đọc trước dòng khai báo | `undefined` | Lỗi | Lỗi |
| Khai báo hai lần trong cùng phạm vi | Được | Lỗi | Lỗi |

Mặc định dùng `const`, dùng `let` khi giá trị phải thay đổi, và tránh `var` trong code mới.

### Phạm vi (scope)

**Scope** là nơi một cái tên dùng được. Khối là mọi thứ nằm giữa `{` và `}`.

```js
function demo() {
  if (true) {
    var a = 1;
    let b = 2;
  }
  console.log(a);   // 1: var bỏ qua khối
  console.log(b);   // ReferenceError: b is not defined
}
```

Khi không tìm thấy một tên trong scope hiện tại, JavaScript tìm ở scope bao ngoài, cứ thế cho đến scope toàn cục. Điều này phụ thuộc vào nơi code được **viết**, không phải nơi nó được gọi.

### Hoisting

Trước khi chạy một scope, JavaScript ghi nhận các khai báo trong đó. Đó là **hoisting**. Bạn nhận được gì trước dòng khai báo tuỳ vào loại khai báo:

```js
sayHi();              // chạy được: cả hàm được hoisting
console.log(x);       // undefined: tên đã có, giá trị thì chưa
console.log(y);       // ReferenceError: y đang ở temporal dead zone

function sayHi() { console.log('hi'); }
var x = 1;
let y = 2;
```

Khoảng từ lúc vào scope đến dòng `let` hoặc `const` là **temporal dead zone**. Lỗi này có ích: nó làm lộ một sai sót mà `var` sẽ giấu đi dưới dạng `undefined`.

Hàm được lưu trong biến, như `const greet = () => {}`, tuân theo quy tắc của `const`, nên bạn không gọi sớm hơn được.

### `const` không có nghĩa là bất biến

```js
const user = { name: 'An' };
user.name = 'Binh';   // được: vẫn object đó, thay đổi bên trong
user = {};            // TypeError: không thể trỏ biến sang chỗ khác
```

`Object.freeze(user)` chặn thay đổi trên object, nhưng chỉ ở cấp đầu tiên.

# Common mistakes

- Nói rằng `let` và `const` không được hoisting. Có, nhưng không đọc được trước dòng khai báo.
- Tin rằng `const` làm object thành chỉ đọc.
- Dùng `var` trong vòng lặp có callback và lần nào cũng nhận giá trị cuối.
- Quên hẳn từ khoá. Ngoài strict mode, việc đó tạo ra một biến toàn cục.

# In practice

Bạn sẽ hiếm khi viết `var`, nhưng sẽ gặp nó trong code cũ và trong câu hỏi phỏng vấn. Một quy tắc lint như `prefer-const` giúp cả nhóm nhất quán.

# Question: scope-var-let
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
`var`, `let` và `const` khác nhau thế nào? Bạn dùng cái nào?

## Answer
`var` có phạm vi hàm, nên nó bỏ qua các khối như `if` và `for`. `let` và `const` có phạm vi khối. Cả ba đều được hoisting, nhưng `var` bắt đầu với giá trị `undefined`, còn đọc `let` hoặc `const` trước dòng khai báo sẽ ném ReferenceError vì temporal dead zone. `let` gán lại được, `const` thì không, dù object mà `const` giữ vẫn thay đổi bên trong được. Tôi mặc định dùng `const` vì nó cho người đọc biết biến sẽ không bị gán lại, dùng `let` khi cần gán lại, và không dùng `var` trong code mới.

## Key points
- var: phạm vi hàm; let và const: phạm vi khối
- Đều được hoisting; let và const có temporal dead zone
- const chặn gán lại, không chặn thay đổi bên trong
- Mặc định const, cần thì let

## Why it matters
Thường là câu JavaScript đầu tiên trong buổi phỏng vấn frontend.

# Question: scope-hoist
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Đoạn này in ra gì?

```js
var x = 1;
function show() {
  console.log(x);
  var x = 2;
}
show();
```

## Choices
- [ ] `1` :: `x` bên trong che `x` bên ngoài trong toàn bộ hàm, kể cả trước dòng khai báo.
- [x] `undefined` :: Khai báo bên trong được đưa lên đầu hàm, nhưng giá trị thì gán sau.
- [ ] `2` :: Phép gán chạy sau `console.log`.

## Answer
Nó in ra `undefined`. Hàm có `x` riêng, được hoisting lên đầu với giá trị `undefined`. Lệnh log chạy trước phép gán. Nếu bên trong hàm dùng `let` thay cho `var`, cùng đoạn code đó sẽ ném ReferenceError.

## Key points
- Khai báo được hoisting, phép gán thì không
- Biến bên trong che biến bên ngoài
- Dùng let thì sẽ báo lỗi

## Why it matters
Kiểm tra bạn hiểu hoisting chứ không chỉ biết cái tên.
