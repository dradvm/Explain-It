---
summary: Khi render một danh sách, mỗi phần tử cần một key ổn định, duy nhất để React biết phần tử nào được thêm, xoá hay di chuyển. Dùng index của mảng làm key sẽ hỏng khi danh sách bị sắp xếp lại hoặc lọc.
---

# Lesson

```tsx
function TodoList({ todos }: { todos: Todo[] }) {
  return (
    <ul>
      {todos.map(todo => (
        <li key={todo.id}>{todo.text}</li>
      ))}
    </ul>
  );
}
```

### Vì sao cần key

Khi danh sách thay đổi, React so sánh phần tử cũ và mới. **Key** là cách nó ghép cặp chúng: "phần tử có key 7 là cùng phần tử với lúc trước". Không có key tốt, React ghép phần tử theo vị trí.

### Thế nào là một key tốt

- **Ổn định:** cùng một phần tử có cùng key qua các lần render.
- **Duy nhất** giữa các phần tử anh em.
- Thường là ID từ dữ liệu của bạn (`todo.id`, `product.sku`). Nếu phần tử không có ID, hãy sinh ID khi phần tử được **tạo ra**, ví dụ bằng `crypto.randomUUID()`, không phải trong lúc render.

### Vì sao index là key tồi

Với `key={index}`, key thuộc về vị trí chứ không thuộc về phần tử. Xoá todo đầu tiên và key của mọi phần tử còn lại đều lệch đi một. React khi đó nghĩ phần tử 0 *đã thay đổi* thay vì phần tử 0 bị xoá, và mọi **state bên trong** các phần tử, như chữ trong ô nhập, checkbox, hay khung đang mở rộng, ở lại với vị trí và xuất hiện ở nhầm phần tử.

Index chỉ chấp nhận được khi danh sách là tĩnh: không bao giờ bị sắp xếp lại, lọc hay chỉnh sửa.

### Không bao giờ sinh key trong lúc render

`key={Math.random()}` cho mỗi phần tử một key mới ở mỗi lần render, nên React huỷ và tạo lại mọi phần tử mỗi lần: chậm, và mất hết state của chúng.

### Key có thể reset component

Key thay đổi báo cho React biết "đây là một component khác". `<ProfileForm key={userId} />` reset state nội bộ của form mỗi khi người dùng thay đổi, một mẹo hữu ích.

# Common mistakes

- Dùng index của mảng cho danh sách có thay đổi.
- Dùng `Math.random()` hoặc `Date.now()` làm key.
- Đặt key trên phần tử con thay vì phần tử ngoài cùng được trả về từ `map`.
- Bỏ qua cảnh báo "each child should have a unique key".

# In practice

Danh sách đến từ API thường có ID, nên `key={item.id}` hầu như luôn đúng. Khi thấy giá trị ô nhập nhảy sang nhầm dòng sau khi xoá, hãy kiểm tra key trước tiên.

# Question: keys-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Vì sao React cần `key` khi render danh sách, và vì sao dùng index của mảng thường là ý tồi?

## Answer
Khi một danh sách render lại, React dùng key để ghép mỗi phần tử mới với phần tử trước đó, từ đó biết phần tử nào được thêm, xoá hay di chuyển và cập nhật DOM hiệu quả trong khi vẫn giữ state của từng phần tử. Key phải ổn định và duy nhất giữa các phần tử anh em, thường là ID của phần tử. Với index làm key, key thuộc về một vị trí chứ không thuộc về phần tử, nên khi chèn, xoá phần tử hoặc sắp xếp danh sách, các phần tử nhận key khác đi. React khi đó cập nhật nhầm phần tử, và state bên trong các phần tử, như chữ đã gõ hay ô đã tích, bị gắn vào một phần tử khác. Index chỉ an toàn với danh sách tĩnh không bao giờ đổi thứ tự.

## Key points
- Key ghép cặp phần tử giữa các lần render
- Ổn định và duy nhất, thường là ID
- Key bằng index đi theo vị trí, không theo phần tử
- State bị gắn nhầm phần tử sau khi thay đổi

## Why it matters
Được hỏi rất thường xuyên, và là nguồn gốc thật của lỗi giao diện.

# Question: keys-bug
intent: Debugging
format: SingleChoice
difficulty: 2
parent: keys-explain

## Prompt
Mỗi dòng trong danh sách có một ô nhập. Sau khi xoá dòng đầu tiên, chữ vốn ở dòng 2 giờ xuất hiện ở dòng 1, nhưng nhãn của dòng 1 lại đúng. Nguyên nhân khả dĩ nhất là gì?

## Choices
- [x] Danh sách dùng `key={index}` :: Sau khi xoá, các key bị lệch, nên React giữ state ô nhập cũ với vị trí cũ.
- [ ] Ô nhập thiếu thuộc tính `name` :: `name` không ảnh hưởng cách React ghép cặp phần tử.
- [ ] React không hỗ trợ ô nhập trong danh sách :: Có hỗ trợ, với key ổn định.

## Answer
Key bằng index. Khi dòng đầu bị xoá, dòng vốn ở index 1 giờ có key 0. React ghép theo key, nên nó tái sử dụng DOM và state của dòng đầu cũ cho dòng này. Dùng ID ổn định làm key sẽ sửa được.

## Key points
- Key bằng index đi theo vị trí
- ID ổn định giữ state đúng với phần tử

## Why it matters
Nhận ra triệu chứng là một kỹ năng debug thực tế.
