---
summary: Git đưa thay đổi từ thư mục làm việc sang staging area rồi vào commit. Đa số rắc rối hằng ngày, từ conflict đến commit nhầm nhánh, đều dễ xử lý khi bạn biết thay đổi đang ở đâu và người khác đã có nó hay chưa.
---

# Lesson

### Một thay đổi có thể nằm ở đâu

```text
thư mục làm việc --git add--> staging area --git commit--> nhánh local --git push--> remote
```

`git status` cho biết mỗi file đang ở giai đoạn nào. Hãy đọc nó trước khi tìm cách sửa bất cứ điều gì.

- `git fetch` tải commit mới về mà không đụng đến file của bạn.
- `git pull` là `fetch` cộng với merge (hoặc rebase) vào nhánh của bạn.

### Một ngày bình thường

```bash
git switch main && git pull
git switch -c feature/order-filter
# ...sửa code...
git add -p                       # chọn từng phần thay đổi
git commit -m "Filter orders by status"
git push -u origin feature/order-filter
```

Giữ commit nhỏ, mỗi commit một mục đích. Message nói thay đổi đó làm gì, và vì sao nếu điều đó không hiển nhiên.

### Xử lý conflict

Conflict nghĩa là cả hai nhánh đều sửa cùng những dòng đó, nên Git nhờ bạn quyết định.

```text
<<<<<<< HEAD
const pageSize = 20;
=======
const pageSize = 50;
>>>>>>> main
```

1. Chạy `git status` để xem các file bị conflict.
2. Hiểu **cả hai** thay đổi. Nếu không biết vì sao có thay đổi kia, hãy hỏi người viết.
3. Sửa file thành kết quả đúng, có thể là kết hợp cả hai, và xoá các dấu đánh dấu.
4. Build và chạy test. Code đã hết dấu đánh dấu vẫn có thể sai.
5. `git add` file đó, rồi `git commit` nếu là merge, hoặc `git rebase --continue` nếu là rebase.

Nếu bị rối, `git merge --abort` hoặc `git rebase --abort` đưa bạn về lúc bắt đầu.

Thường xuyên merge `main` vào nhánh của bạn giúp conflict luôn nhỏ.

### Hoàn tác

| Tình huống | Lệnh |
|---|---|
| Bỏ các sửa đổi trong một file (sẽ mất hẳn) | `git restore file` |
| Đưa file ra khỏi staging, giữ sửa đổi | `git restore --staged file` |
| Sửa commit cuối, chưa push | `git commit --amend` |
| Bỏ commit cuối, giữ thay đổi trong staging | `git reset --soft HEAD~1` |
| Hoàn tác commit mà người khác đã có | `git revert <commit>` |

`git reset --hard` xoá cả phần việc chưa commit, nên hãy chắc chắn trước khi dùng. Ranh giới luôn như nhau: **chưa chia sẻ thì được viết lại; đã chia sẻ thì dùng revert**.

### Lấy lại một commit

`git reflog` liệt kê những nơi nhánh của bạn đã trỏ đến gần đây. Commit bạn "làm mất" vì reset thường vẫn còn ở đó:

```bash
git reflog
git switch -c rescue abc1234
```

Nó không thể khôi phục các sửa đổi chưa từng được commit.

### Những thứ không nên commit

Đưa `node_modules/`, `bin/`, `obj/` và file cấu hình local có secret vào `.gitignore`. Nó chỉ có tác dụng với file Git chưa theo dõi. Với file đã commit, hãy chạy thêm `git rm --cached file`.

# Common mistakes

- Xử lý conflict bằng cách luôn chọn "bản của mình", âm thầm xoá mất công sức của đồng đội.
- Dùng `git add .` mà không nhìn lại, rồi commit cả secret hoặc code debug.
- Dùng `reset --hard` khi còn việc chưa commit.
- Làm trên một nhánh suốt hai tuần rồi merge tất cả một lần.

# In practice

Dùng công cụ đồ hoạ hoặc editor cho việc hằng ngày là ổn. Bạn vẫn nên giải thích được chuyện gì diễn ra bên dưới, vì đó là thứ bạn cần khi có sự cố.

# Question: gitd-conflict
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
Bạn merge `main` vào nhánh của mình và gặp conflict ở một file mà đồng đội cũng sửa. Bạn làm gì?

## Answer
Tôi chạy `git status` để xem file nào bị conflict, rồi mở ra đọc cả hai phía giữa các dấu đánh dấu. Mục tiêu là giữ được ý định của cả hai thay đổi, không phải tự động chọn bản của mình. Nếu không hiểu vì sao đồng đội sửa dòng đó, tôi xem commit hoặc hỏi trực tiếp. Tôi sửa file thành kết quả đúng, xoá dấu đánh dấu, rồi build và chạy test, vì file trông sạch vẫn có thể chạy sai. Sau đó tôi `git add` các file và commit phần merge. Nếu quá rối, tôi chạy `git merge --abort` và làm lại từ đầu. Để tránh conflict lớn, tôi giữ nhánh ngắn ngày và thường xuyên cập nhật từ `main`.

## Key points
- Đọc cả hai phía và hiểu ý định
- Hỏi người viết khi không chắc
- Build và test sau khi xử lý
- abort là đường lui an toàn
- Nhánh ngắn ngày giúp ít conflict

## Why it matters
Chuyện này xảy ra hằng tuần trong một nhóm, và người phỏng vấn lắng nghe xem bạn có cẩn thận với code của người khác không.

# Question: gitd-wrong-branch
intent: Scenario
format: SingleChoice
difficulty: 2

## Prompt
Bạn lỡ commit vào `main` ở local và chưa push. Bạn muốn commit đó nằm trên nhánh mới `feature/x`. Cách nào đúng?

## Choices
- [x] `git branch feature/x`, rồi `git reset --hard origin/main`, rồi `git switch feature/x` :: Đúng. Nhánh mới giữ commit, sau đó main lùi lại. Hãy kiểm tra trước là không còn việc chưa commit.
- [ ] `git revert HEAD`, rồi `git switch -c feature/x` :: Nhánh mới sẽ chứa cả commit lẫn phần hoàn tác nó, nên thay đổi của bạn biến mất.
- [ ] Xoá thư mục repository rồi clone lại :: Bạn sẽ mất commit, vì nó chỉ tồn tại trên máy bạn.

## Answer
Nhánh chỉ là một cái tên trỏ đến một commit. Tạo `feature/x` trước để giữ commit. Khi đó `main` có thể lùi về cho khớp với remote một cách an toàn, vì chưa có gì được chia sẻ. `reset --hard` xoá thay đổi chưa commit, nên hãy chạy `git status` trước.

## Key points
- Nhánh là con trỏ đến một commit
- Giữ commit trên nhánh mới trước
- Viết lại an toàn vì chưa push
- reset --hard xoá việc chưa commit

## Why it matters
Cho thấy bạn hiểu nhánh là gì, thay vì học thuộc lệnh.
