---
summary: React Testing Library test component theo cách người dùng sử dụng chúng: tìm phần tử theo role và label, tương tác bằng user-event, và kiểm tra những gì hiện ra. Mock mạng ở ranh giới, tránh test chi tiết triển khai, và await giao diện bất đồng bộ.
---

# Lesson

### Ý tưởng

"Test càng giống cách phần mềm được sử dụng, chúng càng cho bạn nhiều tự tin." Hãy test thứ người dùng thấy và làm, không phải state nội bộ hay component dùng những hook nào.

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

test('adds a todo when the form is submitted', async () => {
  const user = userEvent.setup();
  render(<TodoApp />);

  await user.type(screen.getByRole('textbox', { name: /new todo/i }), 'Buy milk');
  await user.click(screen.getByRole('button', { name: /add/i }));

  expect(screen.getByRole('listitem')).toHaveTextContent('Buy milk');
  expect(screen.getByRole('textbox', { name: /new todo/i })).toHaveValue('');
});
```

Công cụ: **Vitest** hoặc Jest để chạy test, **React Testing Library** để render và truy vấn, **user-event** cho tương tác giống thật, các matcher của **jest-dom** như `toBeInTheDocument`.

### Truy vấn, theo thứ tự ưu tiên

1. `getByRole('button', { name: 'Save' })`: cách công nghệ hỗ trợ nhìn trang.
2. `getByLabelText`, `getByPlaceholderText`, `getByText`.
3. `getByTestId`: phương án cuối cùng.

Nếu bạn không tìm được phần tử theo role hay label, người dùng trình đọc màn hình thật có thể cũng không tìm được: đó là gợi ý để sửa accessibility.

| Tiền tố | Khi không tìm thấy | Dùng cho |
|---|---|---|
| `getBy` | Ném lỗi | Phần tử lẽ ra phải có ngay bây giờ |
| `queryBy` | Trả về null | Kiểm tra thứ gì đó **không có** |
| `findBy` | Chờ, rồi ném lỗi | Phần tử xuất hiện **bất đồng bộ** |

### Giao diện bất đồng bộ

```tsx
expect(await screen.findByText('3 results')).toBeInTheDocument();
```

Mock mạng ở ranh giới bằng **MSW** (Mock Service Worker) hoặc một module API được mock, không phải mock hook của React, để logic fetch thật của component được chạy.

### Nên tránh

- Kiểm tra state nội bộ hoặc gọi method của component.
- Snapshot test cho cây lớn mà ai cũng cập nhật mà không đọc.
- Chờ bằng `setTimeout` tuỳ ý; hãy dùng `findBy` hoặc `waitFor`.
- Test thư viện của bên thứ ba; hãy test hành vi của bạn.

### Ngoài test component

Hàm thuần (reducer, hàm định dạng) dùng unit test thông thường. Một vài test end-to-end bằng Playwright hoặc Cypress bao quát các luồng quan trọng như đăng nhập và thanh toán trong trình duyệt thật.

# Common mistakes

- Truy vấn theo tên class hoặc cấu trúc DOM.
- Dùng `getBy` cho phần tử xuất hiện sau, gây lỗi chập chờn.
- Mock nhiều đến mức test không còn chạy hành vi thật.
- Test chi tiết triển khai, hỏng mỗi lần refactor.
- Không test trạng thái đang tải và lỗi.

# In practice

Người phỏng vấn có thể hỏi bạn sẽ test một form hay một component lấy dữ liệu thế nào. Trả lời với truy vấn theo role, user-event, `findBy` và MSW cho thấy bạn nắm thực hành hiện đại.

# Question: rt-approach
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Bạn sẽ test thế nào một component `ProductList` lấy sản phẩm từ `/api/products`, hiển thị spinner khi đang tải, sau đó là danh sách, và thông báo lỗi nếu request thất bại?

## Answer
Tôi dùng React Testing Library với Vitest và mock mạng ở ranh giới bằng MSW, để code lấy dữ liệu thật của component được chạy. Với trường hợp thành công, tôi đăng ký một handler trả về hai sản phẩm, render component, kiểm tra chỉ báo đang tải được hiển thị, rồi dùng `await screen.findByRole('listitem')` hoặc `findAllByRole` để chờ danh sách và kiểm tra tên sản phẩm xuất hiện, spinner đã biến mất bằng `queryBy...` trả về null. Với trường hợp thất bại, tôi ghi đè handler để trả về 500, render, và `await screen.findByRole('alert')` để kiểm tra thông báo lỗi. Tôi cũng test trường hợp danh sách rỗng. Tôi tránh kiểm tra state nội bộ hay mock `useEffect`; test mô tả thứ người dùng nhìn thấy.

## Key points
- RTL với Vitest
- Mock mạng bằng MSW, không mock hook
- findBy cho nội dung bất đồng bộ; queryBy để kiểm tra không có
- Test đang tải, thành công, rỗng và lỗi
- Kiểm tra hành vi nhìn thấy được

## Why it matters
Một câu hỏi thực tế về test cho vị trí frontend.

# Question: rt-query
intent: Comparison
format: SingleChoice
difficulty: 1

## Prompt
Bạn muốn kiểm tra rằng thông báo lỗi **không** hiển thị sau khi lưu thành công. Truy vấn nào phù hợp?

## Choices
- [ ] `getByText('Save failed')` :: Nó ném lỗi khi không có phần tử, làm test thất bại.
- [x] `expect(screen.queryByText('Save failed')).not.toBeInTheDocument()` :: `queryBy` trả về null khi không có gì khớp.
- [ ] `findByText('Save failed')` :: Nó chờ phần tử xuất hiện và thất bại nếu không có.

## Answer
`queryBy` trả về null thay vì ném lỗi, nên đây là công cụ đúng để kiểm tra một thứ không có mặt.

## Key points
- queryBy để kiểm tra không có
- getBy ném lỗi; findBy chờ

## Why it matters
Cho thấy hiểu biết về API test.
