---
summary: Merge kết hợp các nhánh bằng một merge commit và giữ lịch sử đúng như đã diễn ra; rebase phát lại các commit của bạn lên trên nhánh khác để có lịch sử thẳng nhưng viết lại ID commit. Đừng bao giờ rebase các commit mà người khác đã pull.
---

# Lesson

Bạn tạo nhánh `feature/login` từ `main`. Trong lúc đó đồng đội đã push lên `main`. Có hai cách để đưa thay đổi của họ vào nhánh của bạn, hoặc của bạn vào `main`:

### Merge

```bash
git checkout feature/login
git merge main
```

Tạo một **merge commit** có hai cha. Commit của bạn và của họ vẫn giữ nguyên như cũ.

```text
main:     A───B───C
               \   \
feature:        D───E───M   (M = merge commit)
```

- An toàn: không lịch sử nào bị viết lại.
- Lịch sử cho thấy công việc thực sự diễn ra thế nào, nhưng nhiều merge commit có thể làm nó rối.

### Rebase

```bash
git checkout feature/login
git rebase main
```

Lấy các commit của bạn (D, E) và **phát lại** chúng lên trên `main` mới nhất, tạo ra các commit mới (D', E') với ID mới.

```text
main:     A───B───C
                   \
feature:            D'───E'
```

- Lịch sử thẳng, dễ đọc.
- Viết lại commit. Nếu người khác đã có D và E cũ, lịch sử của họ giờ xung đột với của bạn.

### Quy tắc vàng

**Đừng bao giờ rebase các commit mà người khác đã pull** (các nhánh dùng chung như `main` hay `develop`). Rebase nhánh cục bộ, chưa push, hoặc nhánh tính năng cá nhân của bạn là ổn. Sau khi rebase một nhánh đã push, bạn phải `git push --force-with-lease`, an toàn hơn `--force` vì nó từ chối nếu ai đó khác đã push trong lúc đó.

### Xung đột

Cả hai đều có thể dừng lại vì xung đột. Với merge bạn giải quyết một lần; với rebase bạn có thể phải giải quyết cho từng commit được phát lại, rồi `git rebase --continue` (hoặc `--abort` để quay lại).

### Squash merge

Nhiều team merge pull request bằng **squash**: mọi commit của một nhánh trở thành một commit trên `main`. Lịch sử gọn, mỗi tính năng một commit.

### Các lệnh liên quan hữu ích

- `git pull --rebase`: rebase các commit cục bộ lên trên remote thay vì tạo merge commit.
- `git revert <commit>`: hoàn tác một commit bằng cách thêm một commit ngược lại. An toàn trên nhánh dùng chung, khác với `git reset`.
- `git stash`: tạm cất các thay đổi chưa commit.

# Common mistakes

- Rebase một nhánh dùng chung và force-push đè lên công việc của đồng đội.
- Dùng `--force` thay vì `--force-with-lease`.
- Dùng `git reset --hard` trên lịch sử dùng chung để "hoàn tác" thay vì `git revert`.
- Commit những thay đổi lớn, lẫn lộn với message kiểu "fix".

# In practice

Hãy theo quy ước của team. Một cách làm phổ biến: nhánh tính năng sống ngắn, rebase hoặc merge `main` vào nhánh của bạn để luôn cập nhật, mở pull request, nhận review, và squash-merge. Viết commit message rõ ràng nói lên vì sao.

# Question: mvr-compare
intent: Comparison
format: OpenEnded
difficulty: 1

## Prompt
Khác biệt giữa `git merge` và `git rebase` là gì? Khi nào bạn dùng mỗi cái?

## Answer
`git merge` kết hợp hai nhánh bằng cách tạo một merge commit có cả hai lịch sử làm cha; các commit có sẵn không bị đụng tới, nên nó luôn an toàn trên nhánh dùng chung, nhưng lịch sử có thể rối vì merge commit. `git rebase` lấy các commit trên nhánh của tôi và phát lại chúng lên trên nhánh khác, tạo commit mới với ID mới, cho lịch sử gọn, thẳng nhưng viết lại lịch sử. Tôi dùng rebase để cập nhật nhánh tính năng của mình với `main` mới nhất trước khi mở pull request, và dùng merge, hoặc squash-merge theo quy ước team, để tích hợp vào nhánh dùng chung. Quy tắc then chốt là không bao giờ rebase các commit mà người khác đã pull, và dùng `--force-with-lease` nếu buộc phải push một nhánh đã rebase.

## Key points
- Merge: merge commit, không viết lại, an toàn
- Rebase: phát lại commit, ID mới, lịch sử thẳng
- Không bao giờ rebase commit dùng chung/công khai
- Khi nào dùng mỗi cái, nhắc tới force-with-lease

## Why it matters
Câu hỏi Git phổ biến nhất trong phỏng vấn.

# Question: mvr-undo
intent: Scenario
format: SingleChoice
difficulty: 2
parent: mvr-compare

## Prompt
Một commit làm hỏng production đã được push lên `main` một giờ trước, và vài đồng đội đã pull từ đó. Cách an toàn nhất để hoàn tác là gì?

## Choices
- [ ] `git reset --hard HEAD~1` rồi force-push :: Việc đó viết lại lịch sử dùng chung và làm hỏng mọi người đã pull.
- [x] `git revert <commit>` rồi push commit mới :: Nó hoàn tác thay đổi bằng một commit mới, giữ nguyên lịch sử dùng chung.
- [ ] Xoá nhánh `main` rồi tạo lại :: Phá huỷ và không cần thiết.

## Answer
`git revert` tạo một commit mới áp dụng phần ngược lại của commit lỗi, nên thay đổi được hoàn tác mà không viết lại lịch sử đồng đội đã có. Reset rồi force-push sẽ làm hỏng bản sao cục bộ của họ.

## Key points
- Revert thêm một commit ngược lại
- Không viết lại lịch sử dùng chung

## Why it matters
Một tình huống Git thực tế mà lập trình viên nào cũng gặp.
