---
summary: Database quan hệ lưu dữ liệu có cấu trúc, có quan hệ và quy tắc chặt chẽ, và là lựa chọn mặc định đúng cho đa số ứng dụng. NoSQL là một họ database, mỗi loại dành cho một kiểu truy cập cụ thể, và nhiều project dùng nó bên cạnh SQL chứ không thay thế SQL.
---

# Lesson

### Database quan hệ

PostgreSQL, SQL Server và MySQL lưu các dòng trong những bảng có schema cố định. Chúng cho bạn join, ràng buộc, transaction, và cả những truy vấn bạn chưa tính trước. Nếu chưa chắc, hãy bắt đầu từ đây.

### NoSQL không phải một thứ duy nhất

| Loại | Ví dụ | Phù hợp với |
|---|---|---|
| Document | MongoDB | Object có hình dạng thay đổi, được đọc nguyên khối |
| Key-value | Redis | Cache, session, bộ đếm: rất nhanh khi biết key |
| Wide-column | Cassandra | Lượng ghi khổng lồ với các truy vấn biết trước |
| Đồ thị | Neo4j | Dữ liệu mà câu hỏi nằm ở chính các mối quan hệ |

### Cùng dữ liệu, hai hình dạng

Trong SQL, một đơn hàng là nhiều dòng trong nhiều bảng. Trong document database, nó thường là một document:

```json
{
  "_id": "o-1001",
  "customer": { "id": "c-7", "name": "An" },
  "items": [
    { "product": "Keyboard", "price": 450000, "quantity": 1 }
  ],
  "status": "paid"
}
```

Đọc đơn hàng chỉ cần một lần đọc và không cần join. Cái giá phải trả là **dữ liệu trùng lặp**: nếu khách đổi tên, cái tên đó đang nằm trong nhiều document. Với SQL, bạn thiết kế từ dữ liệu. Với document database, bạn thiết kế từ **những câu hỏi ứng dụng sẽ hỏi**.

### Schema

"Schemaless" không có nghĩa là không có schema. Nó chuyển từ database vào code của bạn. Database sẽ nhận một document thiếu giá, nên ứng dụng phải tự kiểm tra. Với SQL, database sẽ từ chối.

### Tính nhất quán và khả năng mở rộng

- Database SQL theo cách truyền thống lớn lên bằng server mạnh hơn và thêm các bản sao để đọc. Một server tốt đi được rất xa, xa hơn nhiều so với nhu cầu của một sản phẩm nhỏ.
- Nhiều database NoSQL được thiết kế để chia dữ liệu ra nhiều server. Một số cung cấp **eventual consistency**: trong một khoảng thời gian ngắn, hai người đọc có thể thấy giá trị khác nhau.

Ranh giới giờ không còn rõ như trước. PostgreSQL lưu và đánh index được JSON (`jsonb`), còn MongoDB hỗ trợ transaction trên nhiều document.

### Cách chọn

Hãy hỏi:

1. Có nhiều quan hệ, hoặc quy tắc như "đơn hàng phải có khách hàng" không? SQL.
2. Có nhiều thay đổi phải cùng thành công, như tiền hoặc tồn kho không? SQL.
3. Tôi luôn đọc nguyên một object theo key, với hình dạng thay đổi? Document database có thể phù hợp.
4. Tôi cần dữ liệu tạm rất nhanh? Redis, **bên cạnh** database chính.

Đổi database về sau rất tốn kém. "Nó hiện đại" và "nó mở rộng tốt" không phải lý do nếu không có con số.

### Trên các nền tảng bạn dùng

Render và Railway đều có PostgreSQL và một kho key-value tương thích Redis, nên bộ đôi phổ biến, SQL cho dữ liệu và Redis cho cache, rất dễ thử.

# Common mistakes

- Nói chung chung rằng NoSQL nhanh hơn SQL. Còn tuỳ truy vấn và index.
- Chọn MongoDB cho dữ liệu rõ ràng là quan hệ, rồi tự viết join trong code ứng dụng.
- Tin rằng database SQL không xử lý được nhiều dữ liệu.
- Coi Redis là nơi duy nhất chứa dữ liệu quan trọng mà không nghĩ đến việc lưu bền vững.

# In practice

Nếu project của bạn dùng MongoDB vì bài hướng dẫn dùng nó, hãy sẵn sàng nói hôm nay bạn sẽ chọn gì và vì sao. Một câu thật thà như "em sẽ dùng PostgreSQL, vì đơn hàng và khách hàng là dữ liệu quan hệ" là câu trả lời tốt.

# Question: nos-compare
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
Database SQL và NoSQL khác nhau thế nào, và bạn chọn ra sao?

## Answer
Database SQL lưu dữ liệu trong bảng có schema cố định và quan hệ. Chúng hỗ trợ join, ràng buộc và transaction, và trả lời được cả những truy vấn tôi chưa tính trước. NoSQL gồm nhiều loại: document database như MongoDB, kho key-value như Redis, wide-column và database đồ thị. Chúng bỏ bớt một số tính năng tổng quát để làm thật tốt một kiểu truy cập, và nhiều loại dễ chia ra nhiều server hơn. Tôi chọn theo dữ liệu và truy vấn. Với một cửa hàng có khách hàng, đơn hàng và thanh toán, tôi dùng PostgreSQL, vì dữ liệu có quan hệ và phải nhất quán. Document database hợp với object có hình dạng thay đổi và được đọc nguyên khối, như định nghĩa của các biểu mẫu. Tôi thêm Redis bên cạnh database chính để cache. Nếu chưa chắc, tôi bắt đầu bằng SQL.

## Key points
- SQL: schema, quan hệ, ràng buộc, transaction
- NoSQL: nhiều loại, mỗi loại cho một kiểu truy cập
- Chọn theo dữ liệu và truy vấn, không theo mốt
- Có thể dùng cả hai cùng lúc
- SQL là mặc định an toàn

## Mistakes
- "NoSQL nhanh hơn"
- Coi MongoDB và NoSQL là một

## Why it matters
Người phỏng vấn muốn nghe lý do gắn với một trường hợp, không phải danh sách tính năng.

# Question: nos-pick
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
Bạn xây một trang bán vé. Một ghế không bao giờ được bán hai lần, và mỗi khoản thanh toán phải khớp với một đơn hàng. Database chính nào phù hợp nhất?

## Choices
- [ ] Redis, vì nó nhanh nhất :: Vấn đề ở đây không phải tốc độ, mà là các quy tắc và việc lưu trữ lâu dài.
- [x] PostgreSQL, với transaction và ràng buộc duy nhất trên ghế :: Đúng. Chính database sẽ từ chối lần bán thứ hai.
- [ ] Một document database, vì vé có thể có các trường khác nhau :: Trường thay đổi là vấn đề nhỏ hơn, và PostgreSQL lưu được chúng dưới dạng JSON.

## Answer
Yêu cầu quan trọng là tính đúng đắn giữa các dữ liệu liên quan. Ràng buộc duy nhất trên sự kiện và ghế khiến việc bán trùng là không thể, kể cả khi hai request đến cùng lúc, còn transaction giữ đơn hàng và thanh toán đi cùng nhau.

## Key points
- Xác định yêu cầu quan trọng nhất
- Ràng buộc ngăn việc bán trùng
- Transaction giữ các thay đổi liên quan đi cùng nhau

## Why it matters
Cho thấy bạn bắt đầu từ yêu cầu thay vì công cụ yêu thích.
