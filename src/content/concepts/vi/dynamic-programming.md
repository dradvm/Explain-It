---
summary: Quy hoạch động giải một bài toán bằng cách giải các phiên bản nhỏ hơn của nó đúng một lần rồi dùng lại kết quả. Ở mức fresher, bạn cần nhận ra bài toán con lặp lại, thêm memoisation vào lời giải đệ quy, và biết khi nào không dùng được.
---

# Lesson

### Ý tưởng

**Quy hoạch động** (dynamic programming, DP) là đệ quy có tính toán: giải mỗi bài toán con **một lần**, lưu kết quả và dùng lại. Nó phù hợp khi có đủ hai điều:

1. **Bài toán con chồng lặp**: cùng một bài toán nhỏ xuất hiện lại nhiều lần.
2. **Cấu trúc con tối ưu**: lời giải tốt nhất ghép được từ lời giải tốt nhất của các bài nhỏ hơn.

### Bắt đầu bằng đệ quy

**Bài toán**: bạn leo cầu thang có `n` bậc, mỗi lần một hoặc hai bậc. Có bao nhiêu cách khác nhau?

Bước cuối đến từ bậc `n - 1` hoặc bậc `n - 2`, nên `ways(n) = ways(n - 1) + ways(n - 2)`.

```csharp
long Ways(int n) => n <= 1 ? 1 : Ways(n - 1) + Ways(n - 2);
```

Đúng nhưng chậm. `Ways(40)` tạo ra hơn 300 triệu lời gọi, vì cùng những giá trị đó bị tính đi tính lại.

### Memoisation: từ trên xuống

Giữ nguyên đệ quy, và nhớ kết quả:

```csharp
long Ways(int n, Dictionary<int, long> memo)
{
    if (n <= 1) return 1;
    if (memo.TryGetValue(n, out var known)) return known;
    return memo[n] = Ways(n - 1, memo) + Ways(n - 2, memo);
}
```

Giờ mỗi `n` chỉ được tính một lần: thời gian O(n) và bộ nhớ O(n).

### Lập bảng: từ dưới lên

Bắt đầu từ các trường hợp nhỏ nhất rồi đi lên. Không có đệ quy, và ở đây chỉ cần hai giá trị gần nhất:

```csharp
long Ways(int n)
{
    long previous = 1, current = 1;
    for (int i = 2; i <= n; i++)
        (previous, current) = (current, previous + current);
    return current;
}
```

Thời gian O(n) và bộ nhớ O(1).

### Bài toán có lựa chọn: đổi tiền xu

Tìm số đồng xu ít nhất để đủ một số tiền, mỗi loại xu dùng bao nhiêu lần cũng được. Cách luôn lấy đồng lớn nhất (**tham lam**, greedy) có thể sai: với các xu 1, 3 và 4, số tiền 6 cho ra 4 + 1 + 1, trong khi 3 + 3 tốt hơn. DP thử từng loại xu ở vị trí cuối cùng:

```csharp
int MinCoins(int[] coins, int amount)
{
    var best = new int[amount + 1];              // best[a] = số xu ít nhất cho số tiền a
    for (int a = 1; a <= amount; a++)
    {
        best[a] = int.MaxValue;
        foreach (var c in coins)
            if (c <= a && best[a - c] != int.MaxValue)
                best[a] = Math.Min(best[a], best[a - c] + 1);
    }
    return best[amount] == int.MaxValue ? -1 : best[amount];
}
```

Thời gian là O(số tiền × số loại xu).

### Bốn bước cho mọi bài DP

1. **Trạng thái**: nói bằng một câu `best[i]` nghĩa là gì.
2. **Công thức chuyển**: nó được ghép từ các trạng thái nhỏ hơn thế nào.
3. **Trường hợp cơ sở**: những đáp án biết ngay mà không cần tính.
4. **Thứ tự**: trạng thái nhỏ trước, và đáp án cuối nằm ở đâu.

Nếu chưa viết được bước 1 thành một câu, đừng bắt đầu code.

# Common mistakes

- Lập bảng trước khi tìm ra công thức đệ quy.
- Sai trường hợp cơ sở.
- Dùng cách tham lam mà không thử tìm phản ví dụ.
- Thêm memo ở nơi bài toán con không bao giờ lặp lại, như tìm kiếm nhị phân. Chỉ tốn thêm bộ nhớ.

# In practice

Fresher hiếm khi bị hỏi DP khó. Leo cầu thang, đổi tiền xu và tổng lớn nhất của các phần tử không kề nhau là đủ để luyện mẫu này. Trong công việc hằng ngày, cùng ý tưởng đó được gọi là caching.

# Question: dyn-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Quy hoạch động là gì? Giải thích bằng một ví dụ đơn giản.

## Answer
Quy hoạch động giải một bài toán bằng cách chia nó thành các phiên bản nhỏ hơn của chính nó, giải mỗi phiên bản một lần và lưu kết quả. Nó dùng được khi cùng bài toán con lặp lại và khi lời giải tốt nhất được ghép từ lời giải tốt nhất của các phần nhỏ. Ví dụ là đếm số cách leo n bậc thang, mỗi lần một hoặc hai bậc: `ways(n) = ways(n - 1) + ways(n - 2)`. Đệ quy thường tốn thời gian hàm mũ, vì nó tính cùng những bậc đó nhiều lần. Nếu tôi lưu từng kết quả, tức memoisation, thời gian còn O(n). Tôi cũng có thể đi từ dưới lên bằng một vòng lặp, và ở đây chỉ cần hai giá trị gần nhất nên bộ nhớ là O(1).

## Key points
- Giải mỗi bài toán con một lần và dùng lại
- Cần bài toán con chồng lặp và cấu trúc con tối ưu
- Memoisation đi từ trên xuống, lập bảng đi từ dưới lên
- Ví dụ kèm độ phức tạp trước và sau

## Why it matters
Người phỏng vấn muốn nghe ý tưởng bằng lời đơn giản, không cần một bài đố khó.

# Question: dyn-greedy
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
Để đủ một số tiền với ít đồng xu nhất, đồng đội của bạn luôn lấy đồng lớn nhất còn vừa. Với đầu vào nào thì cách này cho kết quả sai?

## Choices
- [ ] Xu 1, 5, 10 và số tiền 15 :: 10 + 5 là hai đồng, đúng là đáp án tốt nhất.
- [x] Xu 1, 3, 4 và số tiền 6 :: Đúng. Cách tham lam cho ra 4 + 1 + 1, trong khi 3 + 3 chỉ cần hai đồng.
- [ ] Xu 1, 2 và số tiền 4 :: 2 + 2 là đáp án tốt nhất, và cách tham lam tìm ra được.

## Answer
Cách tham lam không bao giờ xét lại lựa chọn. Sau khi lấy 4 thì chỉ còn 1 + 1, nên nó trả về ba đồng thay vì hai. Quy hoạch động so sánh mọi đồng xu có thể đứng cuối và tìm ra 3 + 3. Tham lam vẫn đúng với một số bộ xu, nhưng bạn phải chứng minh chứ không được mặc định như vậy.

## Key points
- Tham lam chọn một lần và không quay lại
- Một phản ví dụ là đủ chứng minh nó sai
- DP so sánh mọi lựa chọn cuối

## Why it matters
Cho thấy bạn thử ý tưởng bằng ví dụ trước khi tin nó.
