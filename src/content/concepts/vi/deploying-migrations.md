---
summary: Trong lúc deploy, bản cũ và bản mới của ứng dụng dùng chung một database trong một khoảng thời gian. Hãy chạy migration đúng một lần, thành một bước riêng trước khi bản mới khởi động, và làm cho mỗi thay đổi schema chạy được với cả hai bản.
---

# Lesson

### Vì sao database là phần khó

Bạn có thể thay code ứng dụng trong vài giây rồi đưa code cũ trở lại. Với dữ liệu thì không. Cột đã xoá là mất, và rollback ứng dụng không đem nó về.

### Chạy migration một lần, trước bản mới

Render và Railway đều có **pre-deploy command**. Nó chạy sau khi build và trước khi bản mới nhận lưu lượng. Nếu nó lỗi, lần deploy dừng lại và bản cũ vẫn chạy. (Trên Render, tính năng này cần service trả phí.)

Image production không có .NET SDK, nên ở đó không có `dotnet ef`. **Migration bundle** giải quyết việc này: một file thực thi duy nhất chứa các migration của bạn. Thêm nó vào giai đoạn build của Dockerfile:

```dockerfile
RUN dotnet tool install --global dotnet-ef
RUN /root/.dotnet/tools/dotnet-ef migrations bundle -o /app/efbundle
```

Giai đoạn cuối vốn đã copy `/app`, nên pre-deploy command là:

```bash
./efbundle
```

Nó dùng connection string mà ứng dụng của bạn được cấu hình, ở đây lấy từ `ConnectionStrings__Shop`.

Vì sao không gọi `Database.Migrate()` lúc khởi động? Khi có nhiều instance, instance nào cũng cố migrate; ứng dụng web phải có quyền sửa schema; và lỗi hiện ra dưới dạng ứng dụng bị crash thay vì một bước thất bại. Với ứng dụng nhỏ chạy một instance thì chấp nhận được, miễn là bạn giải thích được giới hạn của nó.

### Code cũ và code mới chạy chồng lên nhau

Deploy không gián đoạn khởi động bản mới trong khi bản cũ vẫn phục vụ người dùng. Vì thế schema phải chạy được với **cả hai**. Đổi tên cột trong một bước sẽ làm hỏng bản cũ ngay khi migration chạy.

### Mở rộng rồi thu hẹp (expand and contract)

Chia một thay đổi phá vỡ tương thích thành các bản release an toàn. Để đổi tên `Phone` thành `PhoneNumber`:

1. **Mở rộng**: thêm `PhoneNumber` dạng cột nullable. Phát hành code ghi vào cả hai cột và vẫn đọc cột cũ.
2. **Bù dữ liệu (backfill)**: copy các giá trị có sẵn từ `Phone`, chia theo lô nếu bảng lớn.
3. **Chuyển**: phát hành code đọc cột mới, trong khi vẫn ghi cả hai.
4. **Thu hẹp**: phát hành code không còn dùng `Phone`, rồi xoá cột đó ở một bản release sau.

Cho đến bước cuối, rollback ứng dụng vẫn an toàn.

### Trước khi chạy

- Đọc SQL được sinh ra, tìm lệnh `DROP` và các thay đổi khoá một bảng lớn.
- Có bản backup gần đây và biết cách khôi phục nó.
- Chạy thử migration trên bản sao có lượng dữ liệu sát thực tế. Thứ chỉ mất vài mili giây với 50 dòng có thể khoá một bảng 5 triệu dòng.

# Common mistakes

- Đổi tên hoặc xoá cột trong cùng bản release với code ngừng dùng cột đó.
- Nghĩ rằng rollback ứng dụng cũng rollback luôn database.
- Trỏ bản preview vào database production, khiến một nhánh chưa review migrate nó.
- Chạy migration từ laptop vào production mà không để lại dấu vết gì.

# In practice

Phần lớn thay đổi schema chỉ thêm vào: một bảng mới hoặc một cột nullable. Chúng an toàn trong một bản release. Hãy học cách nhận ra số ít thay đổi có đổi tên, xoá, hoặc biến một cột thành bắt buộc, và chia nhỏ chúng ra.

# Question: dbm-rename
intent: Scenario
format: OpenEnded
difficulty: 3

## Prompt
Bạn cần đổi tên cột `Phone` thành `PhoneNumber` trong một ứng dụng đang chạy, được deploy không gián đoạn. Làm sao để người dùng không gặp lỗi?

## Answer
Tôi không đổi tên trong một bước, vì trong một khoảng thời gian bản cũ vẫn chạy và truy vấn `Phone`. Tôi dùng cách mở rộng rồi thu hẹp. Đầu tiên tôi thêm cột `PhoneNumber` nullable và phát hành code ghi vào cả hai cột nhưng đọc cột cũ. Sau đó tôi bù dữ liệu cho các dòng có sẵn. Tiếp theo tôi phát hành code đọc `PhoneNumber` và vẫn ghi cả hai, nên vẫn rollback được. Khi đã ổn định, tôi phát hành code không còn dùng `Phone`, và ở một bản release sau mới xoá cột. Cách này tốn vài lần deploy, nhưng mỗi lần đều tương thích với bản liền trước. Với một công cụ nội bộ chấp nhận được vài phút gián đoạn, đổi tên trực tiếp trong giờ bảo trì cũng ổn.

## Key points
- Bản cũ và bản mới chạy cùng lúc
- Thêm cột mới và ghi vào cả hai
- Bù dữ liệu, rồi chuyển sang đọc cột mới
- Xoá cột cũ ở bản release sau
- Mọi bước đều rollback được cho đến lúc xoá

## Why it matters
Cho thấy bạn nghĩ đến chính thời điểm deploy, không chỉ trạng thái cuối.

# Question: dbm-when
intent: Comparison
format: SingleChoice
difficulty: 2

## Prompt
Một API chạy ba instance trên Railway. Đâu là chỗ tốt nhất để áp dụng migration của EF Core?

## Choices
- [ ] `Database.Migrate()` trong `Program.cs` :: Instance nào cũng sẽ cố chạy nó, và lỗi hiện ra thành ứng dụng bị crash.
- [x] Trong pre-deploy command chạy một migration bundle :: Đúng. Nó chạy một lần mỗi lần deploy, và nếu lỗi thì bản release dừng lại còn bản cũ vẫn chạy.
- [ ] Chạy tay từ laptop của developer sau mỗi lần deploy :: Code mới chạy với schema cũ cho đến khi có người nhớ ra, và không có dấu vết gì.

## Answer
Pre-deploy command chạy một lần, trước khi bản mới nhận lưu lượng, và có thể dừng lần deploy. Bundle hữu ích vì image runtime không có SDK. Thay đổi schema vẫn phải tương thích với bản cũ, vì bản đó còn chạy cho đến lúc chuyển.

## Key points
- Một lần mỗi lần deploy, không phải mỗi instance
- Trước khi bản mới nhận lưu lượng
- Lỗi thì dừng bản release
- Bundle không cần SDK

## Why it matters
Nối kiến thức EF Core với cách deploy thực sự diễn ra.
