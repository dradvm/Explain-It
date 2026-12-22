---
summary: Continuous integration tự động build và test mọi thay đổi. Continuous delivery giữ cho sản phẩm luôn sẵn sàng phát hành, còn continuous deployment phát hành luôn mà không cần bước thủ công. Thay đổi nhỏ và được kiểm tra kỹ khiến việc release trở nên nhẹ nhàng.
---

# Lesson

### Vấn đề nó giải quyết

Khi không có tự động hoá, ai đó build trên laptop, quên chạy một test, copy file lên server rồi cầu may. CI/CD thay việc đó bằng một **pipeline**: cùng các bước, cùng thứ tự, cho mọi thay đổi.

### Ba thuật ngữ hay bị nhầm

| Thuật ngữ | Tự động hoá phần nào | Ai quyết định phát hành |
|---|---|---|
| Continuous **integration** (CI) | Build, lint và test mỗi lần push hoặc mở pull request | Không nói về phát hành |
| Continuous **delivery** | CI, cộng với một bản build luôn sẵn sàng phát hành | Một người bấm nút |
| Continuous **deployment** | Tất cả, cho đến production | Không ai: qua hết kiểm tra là phát hành |

"CD" có thể là một trong hai khái niệm sau, nên hãy nói rõ bạn đang nói đến cái nào.

### Một pipeline điển hình

```text
push lên một nhánh
  -> CI: restore, lint, build, test          (lỗi? sửa trước khi merge)
  -> pull request: review + link preview
  -> merge vào main
  -> CI chạy lại trên main
  -> deploy: build, migrate database, khởi động bản mới, health check
  -> chuyển lưu lượng                        (lỗi? bản cũ vẫn chạy)
```

### Cách làm cho một nhóm nhỏ

Bạn không cần một nền tảng cloud lớn mới có CI/CD đúng nghĩa:

- **GitHub Actions** chạy build và test.
- **Vercel** deploy ứng dụng React: mỗi nhánh được push có một link preview, còn merge vào `main` thì lên production.
- **Render** hoặc **Railway** deploy API từ cùng repository. Đặt auto-deploy của Render là *After CI Checks Pass*, hoặc bật *Wait for CI* của Railway, để bản build lỗi không bao giờ lên production.

AWS và Azure có dịch vụ pipeline riêng, nhưng các giai đoạn thì giống nhau.

### Điều gì làm CI hữu ích

- **Nhanh**: nên xong trong vài phút, nếu không mọi người sẽ không chờ nó nữa. Chạy các kiểm tra rẻ (lint, type-check) trước.
- **Đáng tin**: một test lúc đậu lúc rớt (flaky) dạy cả nhóm phớt lờ build đỏ.
- **Bắt buộc**: quy tắc bảo vệ nhánh (branch protection) chặn merge cho đến khi kiểm tra đậu.
- **Thay đổi nhỏ**: khi một bản release chỉ có một thay đổi, bạn biết ngay cái gì gây lỗi.

# Common mistakes

- Nói "nhóm em có CI/CD" trong khi chỉ có deploy tự động, không chạy test nào.
- Nghĩ rằng nền tảng hosting sẽ chờ test của bạn. Mặc định nó deploy ngay khi push; bạn phải bật chế độ chờ.
- Để nhánh `main` đỏ hết ngày này sang ngày khác.
- Chạy lại một flaky test đến khi đậu thay vì sửa nó.

# In practice

Với một project trong portfolio, một pipeline test mọi pull request và deploy `main` không tốn nhiều công, và cho bạn câu trả lời cụ thể khi được hỏi "em deploy nó thế nào?".

# Question: cicd-terms
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Continuous integration, continuous delivery và continuous deployment khác nhau thế nào?

## Answer
Continuous integration nghĩa là mọi người merge các thay đổi nhỏ thường xuyên, và mỗi lần push đều được tự động build và test, nên lỗi lộ ra trong vài phút. Continuous delivery đi xa hơn: mọi thay đổi vượt qua kiểm tra đều sẵn sàng phát hành, nhưng con người quyết định lúc nào bấm nút. Continuous deployment bỏ luôn bước cuối đó, nên thay đổi nào qua kiểm tra sẽ tự động lên production. Ví dụ, nếu GitHub Actions test pull request của tôi và việc merge vào `main` tự lên production trên Vercel mà không cần ai duyệt, đó là continuous deployment. Nếu phải có người đưa bản build lên production thì đó là continuous delivery.

## Key points
- CI tự động build và test mọi thay đổi
- Delivery: luôn sẵn sàng phát hành, con người quyết định
- Deployment: thay đổi đạt kiểm tra tự lên production
- Có ví dụ cụ thể cho từng loại

## Why it matters
Câu mở đầu rất phổ biến, và nhiều ứng viên coi hai nghĩa của CD là một.

# Question: cicd-red-build
intent: Scenario
format: SingleChoice
difficulty: 2
parent: cicd-terms

## Prompt
API của bạn kết nối với Render bằng thiết lập mặc định, còn GitHub Actions chạy test. Một commit làm hỏng test được push lên `main`, và bản lỗi vẫn lên production. Cách sửa tốt nhất là gì?

## Choices
- [ ] Xoá test bị lỗi để CI xanh :: Làm vậy là giấu bug mà vẫn deploy nó.
- [x] Cho Render chỉ deploy sau khi CI đậu, và bảo vệ `main` để pull request lỗi không merge được :: Đúng. Nền tảng deploy và việc chạy test là hai hệ thống tách rời cho đến khi bạn nối chúng lại.
- [ ] Nhắc mọi người chạy test ở local trước khi push :: Có ích, nhưng con người hay quên. Quy tắc do pipeline áp đặt thì không.

## Answer
Nền tảng hosting phản ứng với việc push, không phải với kết quả test, trừ khi bạn yêu cầu. Đặt auto-deploy là *After CI Checks Pass* trên Render (hoặc *Wait for CI* trên Railway) sẽ nối hai bên lại. Branch protection thêm một cửa chặn sớm hơn: pull request có kiểm tra lỗi thì không thể merge.

## Key points
- Deploy khi push mặc định không chờ test
- Đặt CI làm điều kiện để deploy
- Bảo vệ nhánh main

## Why it matters
Cho thấy bạn hiểu rằng deploy tự động mà không có cửa chặn chỉ giúp bug lên production nhanh hơn.
