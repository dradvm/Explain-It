---
summary: Mô hình hoá dữ liệu là biến yêu cầu thành các entity, thuộc tính của chúng và quan hệ giữa chúng: một-một, một-nhiều và nhiều-nhiều. Xác định đúng quan hệ định hình mọi truy vấn bạn sẽ viết.
---

# Lesson

Trước khi viết bảng hay class, hãy xác định các **entity** (những thứ hệ thống theo dõi), **thuộc tính** của chúng, và **quan hệ** giữa chúng. Các danh từ trong yêu cầu là điểm khởi đầu tốt.

> "Sinh viên đăng ký các khoá học. Mỗi khoá học do một giảng viên dạy. Một giảng viên có thể dạy nhiều khoá học. Chúng ta ghi lại điểm của mỗi sinh viên cho từng khoá học."

Entity: `Student`, `Course`, `Teacher`, và một `Enrollment` chứa điểm.

### Các kiểu quan hệ

- **Một-nhiều:** một giảng viên dạy nhiều khoá học; mỗi khoá học có một giảng viên. Đặt khoá ngoại ở phía "nhiều": `Courses.TeacherId`.
- **Nhiều-nhiều:** một sinh viên học nhiều khoá và một khoá có nhiều sinh viên. Dùng **bảng nối (junction table)**: `Enrollments(StudentId, CourseId, Grade)`. Dữ liệu thuộc về chính mối quan hệ, như điểm, nằm ở đó.
- **Một-một:** một người dùng có một hồ sơ. Hoặc gộp thành một bảng, hoặc dùng chung khoá. Chỉ tách bảng khi có lý do (dữ liệu ít dùng hoặc nhạy cảm).

```sql
CREATE TABLE Teachers (Id INT PRIMARY KEY, Name NVARCHAR(100) NOT NULL);
CREATE TABLE Courses  (Id INT PRIMARY KEY, Title NVARCHAR(200) NOT NULL,
                       TeacherId INT NOT NULL REFERENCES Teachers(Id));
CREATE TABLE Students (Id INT PRIMARY KEY, Name NVARCHAR(100) NOT NULL);
CREATE TABLE Enrollments (
    StudentId INT REFERENCES Students(Id),
    CourseId  INT REFERENCES Courses(Id),
    Grade     DECIMAL(4,2) NULL,
    PRIMARY KEY (StudentId, CourseId)       -- một sinh viên đăng ký một khoá một lần
);
```

### Khoá

- **Khoá chính (primary key):** định danh duy nhất một dòng. Khoá thay thế (surrogate key, một `INT` identity hoặc GUID) là lựa chọn thường dùng, vì khoá tự nhiên như email có thể thay đổi.
- **Khoá ngoại (foreign key):** tham chiếu khoá chính của bảng khác và cho phép database từ chối các dòng mồ côi.
- **Ràng buộc unique** thực thi quy tắc nghiệp vụ như "email là duy nhất".

### Những câu hỏi làm thay đổi mô hình

Hãy hỏi về các trường hợp biên: Một khoá học có thể có hai giảng viên không? Có giữ lịch sử khi đổi giảng viên không? Sinh viên có thể học lại một khoá không? Mỗi câu trả lời có thể biến quan hệ một-nhiều thành nhiều-nhiều hoặc thêm ngày tháng vào khoá.

# Common mistakes

- Lưu danh sách trong một cột, như `CourseIds = "1,4,7"`, thay vì dùng bảng nối.
- Đặt dữ liệu của mối quan hệ (điểm) vào một trong các entity.
- Dùng email hoặc tên làm khoá chính.
- Bỏ qua khoá ngoại và ràng buộc unique, chỉ dựa vào code ứng dụng.

# In practice

Trong EF Core, bạn biểu diễn cùng mô hình đó bằng các class có navigation property, và migration tạo ra các bảng. Người phỏng vấn hay yêu cầu bạn phác thảo schema cho một hệ thống nhỏ, như thư viện, blog, hay đơn hàng cửa hàng online, rồi hỏi các câu "nếu như...".

# Question: dm-design
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
Mô hình hoá một blog đơn giản: người dùng viết bài, bài viết có thể có nhiều tag, và người dùng có thể bình luận bài viết. Liệt kê các bảng, cột khoá và quan hệ.

## Answer
`Users(Id PK, Email UNIQUE, DisplayName)`. `Posts(Id PK, AuthorId FK → Users, Title, Body, PublishedAt NULL)`: một người dùng có nhiều bài viết. `Comments(Id PK, PostId FK → Posts, AuthorId FK → Users, Body, CreatedAt)`: một bài viết có nhiều bình luận và một người dùng viết nhiều bình luận. `Tags(Id PK, Name UNIQUE)`. Bài viết và tag là quan hệ nhiều-nhiều, nên cần bảng nối `PostTags(PostId FK, TagId FK, PRIMARY KEY(PostId, TagId))`. Tôi sẽ thêm index trên các khoá ngoại dùng để tra cứu, như `Comments.PostId`, và hỏi xem bình luận có thể là trả lời lồng nhau không, khi đó cần thêm cột `ParentCommentId` cho phép null tham chiếu tới `Comments`.

## Key points
- Bảng users, posts, comments, tags kèm khoá
- Một-nhiều với khoá ngoại ở phía nhiều
- Bảng nối cho posts và tags
- Ràng buộc unique hoặc index, kèm một câu hỏi làm rõ

## Why it matters
Thiết kế schema là câu hỏi thực tế phổ biến, bộc lộ tư duy quan hệ.

# Question: dm-csv-column
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
Một bảng lưu danh mục của mỗi sản phẩm dưới dạng chuỗi phân tách bằng dấu phẩy, như `Categories = "phones,sale,new"`. Điều này gây ra vấn đề gì, và bạn sẽ làm gì thay thế?

## Answer
Database không thể làm việc với từng giá trị riêng lẻ. Tìm mọi sản phẩm thuộc "sale" cần tìm kiếm `LIKE '%sale%'`, không dùng được index và còn khớp cả "wholesale"; không có khoá ngoại, nên lỗi gõ nhầm và danh mục đã xoá không bị phát hiện; đổi tên một danh mục nghĩa là viết lại chuỗi ở nhiều dòng; và đếm số sản phẩm theo danh mục rất khó khăn. Nó vi phạm dạng chuẩn thứ nhất, vì một cột chứa danh sách thay vì một giá trị. Thay vào đó, hãy tạo bảng `Categories` và bảng nối `ProductCategories(ProductId, CategoryId)` với khoá ngoại và khoá chính kép. Khi đó truy vấn trở thành các phép join đơn giản, index hoạt động, và tính toàn vẹn được đảm bảo.

## Key points
- Không thể truy vấn hay đánh index từng giá trị một cách tin cậy
- Không có toàn vẹn tham chiếu
- Vi phạm dạng chuẩn thứ nhất
- Sửa: bảng danh mục cộng bảng nối

## Why it matters
Một lỗi schema rất phổ biến của người mới mà người phỏng vấn thích khai thác.
