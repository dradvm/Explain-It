---
summary: Khi hai component cần cùng một dữ liệu thay đổi, hãy chuyển state lên component cha chung gần nhất và truyền xuống dưới dạng props, kèm callback để thay đổi nó. Mỗi phần dữ liệu chỉ nên có một nguồn sự thật.
---

# Lesson

Hai component anh em không thể dùng chung state trực tiếp. Giả sử một bộ lọc sản phẩm và một danh sách sản phẩm đều cần chữ tìm kiếm:

```tsx
// Vấn đề: mỗi component có bản riêng; gõ ở một bên không ảnh hưởng bên kia
function SearchBox() { const [query, setQuery] = useState(""); /* ... */ }
function ProductList() { const [query, setQuery] = useState(""); /* ... */ }
```

### Đưa state lên

Chuyển state lên **component cha chung gần nhất**, và truyền xuống:

```tsx
function ProductPage() {
  const [query, setQuery] = useState("");
  return (
    <>
      <SearchBox value={query} onChange={setQuery} />
      <ProductList query={query} />
    </>
  );
}

function SearchBox({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return <input value={value} onChange={e => onChange(e.target.value)} />;
}

function ProductList({ query }: { query: string }) {
  const visible = products.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));
  return <ul>{visible.map(p => <li key={p.id}>{p.name}</li>)}</ul>;
}
```

Giờ chỉ có **một nguồn sự thật**. `SearchBox` và `ProductList` đơn giản hơn: chúng chỉ render props và báo lại thay đổi.

### State nên nằm ở đâu?

1. Tìm mọi component đọc hoặc thay đổi dữ liệu.
2. Tìm component cha chung gần nhất của chúng.
3. Đặt state ở đó, hoặc ở một component phía trên nếu hợp lý hơn.

Giữ state ở **thấp** nhất có thể: state ở trên cùng ứng dụng khiến mỗi thay đổi làm mọi thứ render lại và component khó tái sử dụng hơn.

### Khi đưa state lên trở nên khó khăn

Nếu state phải đi qua nhiều tầng component không dùng tới nó, gọi là **prop drilling**, hãy cân nhắc:

- **Composition:** truyền element qua `children` để component trung gian không cần props đó.
- **Context** cho giá trị dùng rộng rãi, ít thay đổi (theme, người dùng hiện tại).
- **Thư viện state** hoặc công cụ server state (như TanStack Query) cho dữ liệu phức tạp hoặc dữ liệu từ server.

# Common mistakes

- Giữ nhiều bản sao của cùng một state ở nhiều component và cố đồng bộ chúng bằng effect.
- Mặc định đưa state lên tận đỉnh ứng dụng.
- Dùng state toàn cục cho dữ liệu chỉ hai component anh em dùng chung.

# In practice

Đưa state lên là câu trả lời hằng ngày trong React cho câu hỏi "hai component này nói chuyện với nhau thế nào?". Người phỏng vấn hay hỏi dưới dạng "làm sao truyền dữ liệu giữa hai component anh em?".

# Question: lift-siblings
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Làm sao để chia sẻ dữ liệu giữa hai component anh em trong React?

## Answer
Component anh em không thể truyền dữ liệu trực tiếp cho nhau, nên tôi đưa state lên component cha chung gần nhất. Component cha sở hữu state bằng `useState`, truyền giá trị xuống component hiển thị nó dưới dạng prop, và truyền một callback, như `onChange` hoặc hàm setter, cho component thay đổi nó. Khi component đó gọi callback, state của cha được cập nhật và cả hai component con render lại với giá trị mới, nên chỉ có một nguồn sự thật. Nếu dữ liệu phải đi qua nhiều tầng, tôi sẽ cân nhắc composition, context, hoặc thư viện quản lý state.

## Key points
- Đưa state lên component cha chung gần nhất
- Truyền giá trị xuống dưới dạng props
- Truyền callback để thay đổi nó
- Một nguồn sự thật; nêu phương án thay thế cho cây sâu

## Why it matters
Một trong những câu hỏi React thực tế phổ biến nhất.

# Question: lift-sync
intent: Design
format: OpenEnded
difficulty: 2
parent: lift-siblings

## Prompt
Một đồng nghiệp giữ state `selectedId` ở cả sidebar lẫn khung chi tiết, và dùng `useEffect` để sao chép giá trị từ bên này sang bên kia. Cách làm này sai ở đâu, và bạn sẽ làm gì?

## Answer
Có hai nguồn sự thật cho cùng một dữ liệu, và effect chỉ đồng bộ chúng sau khi render, nên có lúc hai component không thống nhất, gây thêm lần render thừa, và dễ tạo vòng lặp hoặc bỏ sót một chiều. Effect không được thiết kế để giữ state đồng bộ với state khác. Tôi sẽ bỏ cả hai bản sao và đưa `selectedId` lên component cha chung gần nhất, truyền xuống cho cả hai component, kèm callback `onSelect` cho sidebar. Nếu lựa chọn cần giữ được khi tải lại trang hoặc chia sẻ được, URL có thể là nguồn sự thật thay thế.

## Key points
- State trùng lặp là hai nguồn sự thật
- Effect đồng bộ trễ và gây render thừa hoặc vòng lặp
- Đưa lên component cha chung kèm callback
- Tuỳ chọn dùng URL làm nguồn sự thật

## Why it matters
Cho thấy bạn hiểu nguyên tắc một nguồn sự thật.
