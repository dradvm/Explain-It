---
summary: Một workflow của GitHub Actions là file YAML chạy các job trên máy mới tinh khi có sự kiện xảy ra trong repository. Với đa số project, một workflow build và test cả API lẫn web trên mỗi pull request là đủ.
---

# Lesson

### Các khái niệm

- **Workflow**: một file YAML trong `.github/workflows/`.
- **Event**: thứ kích hoạt nó, như `push` hoặc `pull_request`.
- **Job**: một nhóm bước chạy trên một **runner** (máy ảo mới tinh). Các job chạy song song, trừ khi job này `needs` job kia.
- **Step**: một lệnh shell (`run`) hoặc một **action** dùng lại được (`uses`).

### Workflow cho một API .NET và một ứng dụng React

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  api:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-dotnet@v6
        with:
          dotnet-version: 10.0.x
      - run: dotnet restore
      - run: dotnet build --no-restore -c Release
      - run: dotnet test --no-build -c Release

  web:
    runs-on: ubuntu-latest
    defaults:
      run:
        working-directory: web
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 26
          cache: npm
          cache-dependency-path: web/package-lock.json
      - run: npm ci
      - run: npm run lint
      - run: npm test
      - run: npm run build
```

Một step lỗi khi lệnh của nó trả về mã thoát khác 0, và khi đó cả job lỗi.

### Các chi tiết đáng giải thích

- `npm ci`, không phải `npm install`: nó cài đúng những gì lock file ghi, và báo lỗi nếu lock file không khớp với `package.json`.
- **Cache** lưu các package đã tải giữa các lần chạy. Nó giúp chạy nhanh hơn, nhưng kết quả đúng không bao giờ được phụ thuộc vào nó.
- Chạy cả khi `push` lên `main` lẫn khi có `pull_request`: hai pull request có thể đều đậu khi đứng riêng nhưng hỏng khi gộp lại. *Wait for CI* của Railway cũng cần một workflow chạy khi push.
- `permissions: contents: read` giới hạn những gì token của workflow làm được nếu một step bị chiếm quyền.

### Deploy nằm ở đâu?

Với Vercel, Render hay Railway, bạn thường **không cần job deploy**. Chúng theo dõi repository và tự build, nên Actions chỉ cần xác nhận "commit này ổn". Chỉ viết job deploy khi bạn cần một thứ tự mà nền tảng không diễn đạt được. Job đó thường gọi một deploy hook, tức một URL bí mật dùng để bắt đầu deploy:

```yaml
  deploy:
    needs: [api, web]
    if: github.event_name == 'push'
    runs-on: ubuntu-latest
    steps:
      - run: curl -fsS -X POST "$DEPLOY_HOOK"
        env:
          DEPLOY_HOOK: ${{ secrets.RENDER_DEPLOY_HOOK }}
```

Nếu làm cách này, hãy tắt auto-deploy của nền tảng, nếu không mỗi commit sẽ deploy hai lần.

### Secret

Lưu chúng trong Actions secrets của repository và đọc bằng `${{ secrets.NAME }}`. GitHub che chúng trong log, và không truyền chúng cho workflow được kích hoạt bởi pull request từ fork.

# Common mistakes

- Viết thẳng token vào file YAML.
- Chỉ chạy test khi `push` lên `main`, lúc đó đã quá muộn để chặn merge.
- Nghĩ rằng file của job này có sẵn ở job khác. Mỗi job là một máy mới; hãy chuyển file bằng artifact.
- Chạy job deploy trong khi nền tảng cũng tự deploy.

# In practice

Hãy bắt đầu bằng workflow nhỏ nhất có chạy test, rồi đặt nó làm kiểm tra bắt buộc trong phần bảo vệ nhánh. Một workflow mà không ai bắt buộc phải qua thì chỉ để trang trí.

# Question: gha-explain
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Hãy mô tả một workflow GitHub Actions bạn sẽ thiết lập cho repository có API ASP.NET Core và ứng dụng React. Nó chạy khi nào và làm những gì?

## Answer
Tôi cho nó chạy trên mọi pull request và khi push lên `main`. Nó có hai job chạy song song trên hai runner riêng. Job API checkout code, cài .NET SDK, rồi restore, build và chạy `dotnet test`. Job web cài Node kèm cache npm, chạy `npm ci`, sau đó là lint, test và build production, bước này cũng kiểm tra kiểu. Tôi đặt cả hai job làm kiểm tra bắt buộc trên `main`, nên pull request không merge được khi còn job đỏ. Việc deploy tôi để cho nền tảng hosting: Vercel build frontend, còn Render deploy API sau khi CI đậu. Mọi token đều nằm trong Actions secrets, không bao giờ nằm trong YAML.

## Key points
- Kích hoạt: pull request và push lên main
- Restore, build và test từng ứng dụng, trong các job song song
- npm ci để cài đặt lặp lại được
- Kiểm tra bắt buộc chặn merge
- Secret không nằm trong file

## Why it matters
Cho thấy bạn đã tự dựng pipeline, chứ không chỉ nghe nói về nó.

# Question: gha-artifact
intent: Debugging
format: SingleChoice
difficulty: 2
parent: gha-explain

## Prompt
Job `build` chạy `npm run build` và tạo ra `dist/`. Job `check` có `needs: build` nhưng lỗi "dist: No such file or directory". Vì sao?

## Choices
- [ ] `needs` khởi động cả hai job cùng lúc :: `needs` làm điều ngược lại: `check` chờ `build` xong.
- [ ] Cache hết hạn giữa hai job :: Ở đây không có gì đưa `dist/` vào cache, và cache cũng không dùng để chuyển kết quả.
- [x] Mỗi job chạy trên một máy mới, nên file không được chia sẻ trừ khi bạn upload và download artifact :: Đúng. Một cách khác là làm cả hai bước trong cùng một job.

## Answer
Mỗi job có một runner sạch riêng. `needs` chỉ điều khiển thứ tự, không chia sẻ hệ thống file. Hoặc upload `dist/` thành artifact ở job đầu rồi download ở job sau, hoặc đặt cả hai bước vào cùng một job, cách này đơn giản hơn khi chúng luôn chạy cùng nhau.

## Key points
- Mỗi job là một máy mới
- needs chỉ điều khiển thứ tự
- Chia sẻ file bằng artifact, hoặc gộp job

## Why it matters
Một trong những vấn đề đầu tiên người ta gặp khi tách pipeline.
