---
summary: Người phỏng vấn đánh giá cách bạn suy nghĩ, không chỉ code cuối cùng. Một cách tiếp cận lặp lại được, làm rõ đề, lấy ví dụ, brute force trước, rồi cải thiện và kiểm thử, giúp bạn bình tĩnh và thể hiện được lập luận.
---

# Lesson

Trong phỏng vấn code, im lặng rồi đưa ra đáp án hoàn hảo được chấm thấp hơn so với suy nghĩ rõ ràng thành lời và đi tới một đáp án tốt. Hãy dùng cùng các bước sau mỗi lần.

### 1. Làm rõ đề bài

Nhắc lại đề bằng lời của bạn và hỏi về các trường hợp biên:

- Đầu vào và đầu ra là gì? Kiểu, kích thước, khoảng giá trị?
- Đầu vào có thể rỗng, null, có phần tử trùng hay số âm không?
- Với đầu vào không hợp lệ thì xử lý thế nào?

### 2. Làm thử ví dụ

Viết một ví dụ bình thường và một hai trường hợp biên, rồi giải bằng tay. Làm thủ công thường giúp lộ ra thuật toán.

### 3. Nêu lời giải brute force

Nói ra cách đơn giản nhất mà đúng cùng độ phức tạp của nó, kể cả khi chậm: "Kiểm tra mọi cặp, O(n²)." Điều này chứng minh bạn giải được và cho bạn thứ để cải thiện.

### 4. Cải thiện

Tìm những phần việc bị lãng phí. Các bước hay dùng:

- **Hash map / set** để nhớ những gì đã thấy: O(n²) xuống O(n).
- **Sắp xếp trước** để dùng được hai con trỏ hoặc tìm kiếm nhị phân.
- **Hai con trỏ** đi từ hai đầu hoặc với tốc độ khác nhau.
- **Cửa sổ trượt (sliding window)** cho các mảng con liên tiếp.
- **Stack** cho bài toán ghép cặp hoặc "gần nhất".

### 5. Viết code, vừa viết vừa nói

Dùng tên rõ ràng. Xử lý các trường hợp biên bạn đã liệt kê. Giữ đơn giản thay vì cố tỏ ra thông minh.

### 6. Kiểm thử

Chạy tay các ví dụ qua từng dòng code, kể cả trường hợp biên. Sau đó nêu độ phức tạp thời gian và bộ nhớ cuối cùng.

### Khi bị bí

Nói ra điều bạn đang nghĩ: "Mình cần cách nhanh để kiểm tra phần bù có tồn tại không... nghe như hash set." Người phỏng vấn thường gợi ý khi họ thấy được lập luận của bạn.

# Common mistakes

- Bắt đầu code trước khi hiểu đề.
- Im lặng trong lúc suy nghĩ.
- Nhảy ngay tới lời giải thông minh rồi bị lạc thay vì bắt đầu bằng brute force.
- Không kiểm thử, hoặc "kiểm thử" bằng cách đọc lại thay vì chạy tay một ví dụ.

# In practice

Chính những thói quen này giúp bạn làm việc hiệu quả: làm rõ yêu cầu trước khi code, bắt đầu với thứ chạy được, đo đạc, rồi tối ưu ở chỗ quan trọng.

# Question: aap-steps
intent: Scenario
format: OpenEnded
difficulty: 1

## Prompt
Bạn nhận một bài code chưa từng gặp. Hãy trình bày bạn sẽ tiếp cận nó trong buổi phỏng vấn thế nào, trước khi viết dòng code nào.

## Answer
Trước tiên tôi nhắc lại đề và đặt câu hỏi làm rõ về đầu vào, đầu ra và trường hợp biên, như đầu vào rỗng, phần tử trùng, số âm hay kích thước rất lớn. Sau đó tôi làm tay một ví dụ bình thường và một trường hợp biên để hiểu quy luật. Tiếp theo tôi nói ra lời giải brute force cùng độ phức tạp, để có một mốc đúng. Rồi tôi tìm phần việc bị lãng phí và cải thiện, ví dụ bằng hash map, sắp xếp, hai con trỏ hay cửa sổ trượt. Chỉ khi đó tôi mới viết code, vừa viết vừa giải thích, và cuối cùng chạy tay các ví dụ qua code và nêu độ phức tạp thời gian, bộ nhớ. Trong suốt quá trình, tôi suy nghĩ thành lời để người phỏng vấn theo dõi và hỗ trợ được.

## Key points
- Làm rõ đầu vào, đầu ra và trường hợp biên
- Làm tay các ví dụ
- Brute force trước, kèm độ phức tạp
- Cải thiện, rồi code, rồi kiểm thử bằng cách chạy tay
- Suy nghĩ thành lời

## Why it matters
Người phỏng vấn chấm quy trình; một cách tiếp cận có cấu trúc là cải thiện lớn nhất cho fresher.

# Question: aap-duplicates
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
"Cho một danh sách địa chỉ email, trả về những email xuất hiện nhiều hơn một lần." Hãy áp dụng cách tiếp cận: câu hỏi làm rõ, brute force, cải thiện.

## Answer
Câu hỏi làm rõ: So sánh có phân biệt hoa thường không, vì tên miền email không phân biệt hoa thường? Mỗi email trùng có xuất hiện một lần trong kết quả không? Thứ tự có quan trọng không? Danh sách có thể rỗng hoặc chứa null không? Brute force: với mỗi email, so sánh với mọi email phía sau, thời gian O(n²). Cải thiện: duyệt một lượt với dictionary đếm số lần xuất hiện, dùng bộ so sánh không phân biệt hoa thường, rồi trả về các key có số đếm lớn hơn một. Thời gian O(n) và bộ nhớ O(n). Trường hợp biên cần test: danh sách rỗng, không có trùng, cùng email khác kiểu chữ, một email xuất hiện ba lần nhưng chỉ có một lần trong kết quả.

```csharp
var counts = new Dictionary<string, int>(StringComparer.OrdinalIgnoreCase);
foreach (var e in emails) counts[e] = counts.GetValueOrDefault(e) + 1;
return counts.Where(kv => kv.Value > 1).Select(kv => kv.Key).ToList();
```

## Key points
- Hỏi về phân biệt hoa thường và định dạng kết quả
- Nêu brute force O(n²)
- Cải thiện bằng dictionary xuống O(n)
- Liệt kê các trường hợp biên cần test

## Why it matters
Luyện quy trình trên một bài cụ thể là cách biến nó thành phản xạ.
