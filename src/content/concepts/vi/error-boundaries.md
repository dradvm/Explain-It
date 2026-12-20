---
summary: Một lỗi ném ra trong lúc render sẽ unmount toàn bộ cây React, trừ khi có error boundary bắt nó và hiển thị giao diện dự phòng. Boundary bắt lỗi trong render và lifecycle, không bắt lỗi trong event handler hay code bất đồng bộ, những lỗi đó bạn xử lý bằng try/catch và state.
---

# Lesson

Nếu một component ném lỗi trong lúc render, ví dụ đọc `order.customer.name` khi `customer` là null, React không thể hoàn tất việc render. Không có boundary, **toàn bộ ứng dụng bị unmount** và người dùng thấy một trang trắng.

### Một error boundary

Boundary vẫn được viết bằng class component (hoặc dùng package `react-error-boundary`):

```tsx
class ErrorBoundary extends React.Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };                       // chuyển sang giao diện dự phòng
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    reportError(error, info.componentStack);         // gửi tới Sentry hoặc dịch vụ tương tự
  }

  render() {
    return this.state.hasError ? this.props.fallback : this.props.children;
  }
}
```

Dùng thư viện:

```tsx
<ErrorBoundary fallbackRender={({ resetErrorBoundary }) => (
  <div role="alert">
    <p>This section failed to load.</p>
    <button onClick={resetErrorBoundary}>Try again</button>
  </div>
)}>
  <OrderHistory />
</ErrorBoundary>
```

### Boundary bắt được gì

| Bắt được | Không bắt được |
|---|---|
| Lỗi trong lúc render | Lỗi trong event handler |
| Lỗi trong lifecycle method và phần setup của effect | Code bất đồng bộ: `setTimeout`, callback của promise |
| Lỗi trong constructor của component con | Lỗi trong chính boundary |
| | Lỗi khi render phía server |

Với handler và code bất đồng bộ, hãy dùng `try/catch` và đưa lỗi vào state để giao diện hiển thị. (Ném lỗi từ state trong lúc render, như một số thư viện làm, sẽ đưa nó trở lại phạm vi của boundary.)

### Đặt boundary ở đâu

- Một cái ở **cấp cao nhất**, để khi sập sẽ hiện một trang thân thiện thay vì màn hình trắng.
- Quanh các **phần độc lập** (widget ở sidebar, biểu đồ, khung bình luận) để một chỗ lỗi không kéo sập cả trang.
- Router thường có boundary riêng: `errorElement` của React Router.

Luôn **báo cáo** lỗi đã bắt tới dịch vụ giám sát; một boundary âm thầm che lỗi cũng không tốt hơn bị sập là bao.

# Common mistakes

- Không có boundary nào, nên một bản ghi lỗi làm trắng cả ứng dụng.
- Mong boundary bắt được lỗi trong handler click hay callback của fetch.
- Một boundary duy nhất bọc mọi thứ, nên một widget nhỏ lỗi sẽ thay thế cả trang.
- Không log hay báo cáo lỗi.
- Giao diện dự phòng không có cách phục hồi (thử lại hoặc chuyển trang).

# In practice

Ứng dụng React production kết hợp một boundary cấp cao nhất, các boundary cấp từng phần quanh những widget dễ lỗi, và theo dõi lỗi như Sentry. Người phỏng vấn hay hỏi boundary không bắt được những gì.

# Question: eb-scope
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Error boundary trong React là gì, và nó không bắt được những lỗi nào? Bạn xử lý những lỗi đó thế nào?

## Answer
Error boundary là một component bắt các lỗi ném ra trong lúc render component con, trong lifecycle method hay constructor của chúng, hiển thị giao diện dự phòng thay vì để cả cây bị unmount, và có thể báo cáo lỗi qua `componentDidCatch`. Nó là class component dùng `getDerivedStateFromError`, hoặc dùng package `react-error-boundary`. Nó không bắt được lỗi trong event handler, trong code bất đồng bộ như `setTimeout` hay callback của promise, khi render phía server, hoặc trong chính boundary, vì những lỗi đó xảy ra ngoài quá trình render của React. Với chúng, tôi dùng `try/catch` trong handler hoặc `.catch` trên promise, lưu lỗi vào state, và render thông báo lỗi; các thư viện dữ liệu như TanStack Query cung cấp sẵn trạng thái lỗi cho việc này.

## Key points
- Bắt lỗi render, lifecycle và constructor của component con
- Hiển thị giao diện dự phòng thay vì ứng dụng trắng
- Không bắt event handler, code bất đồng bộ, SSR hay chính nó
- try/catch và state lỗi cho những trường hợp đó

## Why it matters
Kiểm tra kiến thức xử lý lỗi ở frontend.

# Question: eb-place
intent: Design
format: SingleChoice
difficulty: 2
parent: eb-scope

## Prompt
Một dashboard có thanh điều hướng trên cùng, biểu đồ doanh thu, bảng đơn hàng gần đây và khung thông báo. Thư viện biểu đồ thỉnh thoảng sập với dữ liệu bất thường. Cách đặt boundary nào là tốt nhất?

## Choices
- [ ] Chỉ một boundary bọc toàn bộ ứng dụng :: Biểu đồ sập sẽ thay cả dashboard bằng giao diện dự phòng.
- [x] Một boundary cấp cao nhất cộng với một boundary quanh biểu đồ (và các widget độc lập khác), mỗi cái có giao diện dự phòng cục bộ và nút thử lại :: Phần còn lại của dashboard vẫn hoạt động khi một widget lỗi.
- [ ] Không dùng boundary; bọc biểu đồ trong try/catch :: try/catch quanh JSX không bắt được lỗi ném ra khi component con render.

## Answer
Boundary cấp từng phần cô lập lỗi, nên khi một widget sập chỉ hiện một giao diện dự phòng nhỏ trong khi phần còn lại của trang vẫn dùng được; boundary cấp cao nhất là lưới an toàn cuối cùng.

## Key points
- Cô lập các phần độc lập
- Giữ một lưới an toàn ở cấp cao nhất

## Why it matters
Cho thấy tư duy thực tế về khả năng chịu lỗi.
