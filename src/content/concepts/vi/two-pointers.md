---
summary: Hai con trỏ và sliding window thay thế nhiều vòng lặp lồng nhau trên mảng hoặc chuỗi bằng một lượt duyệt. Chúng dùng được khi việc dịch một chỉ số cho phép bạn loại bỏ cả một nhóm khả năng cùng lúc.
---

# Lesson

### Hai con trỏ từ hai đầu

**Bài toán**: trong một mảng *đã sắp xếp*, tìm hai số có tổng cho trước. Kiểm tra mọi cặp tốn O(n²).

```csharp
int[]? FindPair(int[] sorted, int target)
{
    int left = 0, right = sorted.Length - 1;
    while (left < right)
    {
        int sum = sorted[left] + sorted[right];
        if (sum == target) return [left, right];
        if (sum < target) left++;    // cần lớn hơn: giá trị nhỏ nhất không còn dùng được
        else right--;                // cần nhỏ hơn: giá trị lớn nhất không còn dùng được
    }
    return null;
}
```

**Vì sao đúng**: nếu tổng quá nhỏ, `sorted[left]` đã được ghép với giá trị lớn nhất còn lại, nên nó không thể khớp với số nào khác. Ta bỏ nó đi an toàn. Mỗi bước loại một phần tử, nên tốn thời gian O(n) và bộ nhớ O(1).

Điều này dựa vào việc mảng đã sắp xếp. Nếu chưa, hash map giải được trong thời gian O(n) và bộ nhớ O(n).

### Hai con trỏ cùng chiều

Một con trỏ đọc, con trỏ kia đánh dấu chỗ cần ghi. Đoạn này bỏ phần tử trùng trong mảng đã sắp xếp mà không cần mảng thứ hai:

```csharp
int RemoveDuplicates(int[] a)
{
    if (a.Length == 0) return 0;
    int write = 1;
    for (int read = 1; read < a.Length; read++)
        if (a[read] != a[read - 1]) a[write++] = a[read];
    return write;                    // 'write' phần tử đầu là kết quả
}
```

### Sliding window

Dùng cho một đoạn **liên tục** của mảng hoặc chuỗi: dài nhất, ngắn nhất, hoặc có tổng tốt nhất. Cửa sổ mở rộng về bên phải và thu hẹp từ bên trái khi vi phạm điều kiện.

**Bài toán**: độ dài chuỗi con dài nhất không có ký tự lặp.

```csharp
int LongestUnique(string s)
{
    var inWindow = new HashSet<char>();
    int left = 0, best = 0;
    for (int right = 0; right < s.Length; right++)
    {
        while (!inWindow.Add(s[right]))    // đã có rồi: thu hẹp từ bên trái
            inWindow.Remove(s[left++]);
        best = Math.Max(best, right - left + 1);
    }
    return best;
}
```

Có vòng lặp trong vòng lặp, nhưng độ phức tạp là **O(n)**, không phải O(n²): `left` chỉ đi tới, nên mỗi ký tự vào một lần và ra nhiều nhất một lần.

Với cửa sổ có kích thước cố định `k`, hãy cộng phần tử mới và trừ phần tử vừa rời đi, thay vì cộng lại cả `k` phần tử.

### Cách nhận ra

| Trong đề bài | Hãy thử |
|---|---|
| Mảng đã sắp xếp, tìm một cặp | Hai con trỏ từ hai đầu |
| Sửa mảng tại chỗ | Con trỏ đọc và con trỏ ghi |
| Chuỗi con hoặc mảng con "dài nhất", "ngắn nhất", "lớn nhất" | Sliding window |
| Các phần tử không cần nằm cạnh nhau | Có lẽ là cách khác |

Cửa sổ thu hẹp khi tổng quá lớn đòi hỏi các giá trị **không âm**. Khi có số âm, thêm một phần tử có thể làm tổng nhỏ đi, và lập luận không còn đúng.

# Common mistakes

- Dùng hai con trỏ từ hai đầu trên mảng chưa sắp xếp.
- Nói sliding window là O(n²) vì có hai vòng lặp.
- Lệch một đơn vị khi tính độ dài cửa sổ. Nó là `right - left + 1`.
- Quên trường hợp đầu vào rỗng.

# In practice

Khi phỏng vấn, hãy nêu cách O(n²) đơn giản trước, rồi chỉ ra phần việc lặp lại: "em đang cộng lại gần như cùng những phần tử đó". Câu này dẫn tự nhiên đến sliding window.

# Question: tp-pair
intent: Application
format: OpenEnded
difficulty: 1

## Prompt
Cho một mảng đã sắp xếp và một số đích, hãy tìm hai số có tổng bằng số đích. Giải thích cách làm và vì sao nó không bỏ sót cặp nào.

## Answer
Cách đơn giản là kiểm tra mọi cặp, tốn O(n²). Vì mảng đã sắp xếp, tôi đặt một con trỏ ở mỗi đầu và xét tổng. Nếu bằng số đích thì xong. Nếu quá nhỏ, tôi dịch con trỏ trái sang phải; nếu quá lớn, tôi dịch con trỏ phải sang trái. Cách này không bỏ sót: khi tổng quá nhỏ, giá trị bên trái đã được ghép với giá trị lớn nhất còn lại, nên không số nào khác giúp nó đạt đích và tôi bỏ được nó. Lập luận tương tự cho phía phải. Mỗi bước loại một phần tử, nên thời gian là O(n) và bộ nhớ thêm là O(1). Nếu mảng chưa sắp xếp, tôi sẽ dùng hash map với bộ nhớ O(n).

## Key points
- Bắt đầu từ hai đầu của mảng đã sắp xếp
- Dịch con trỏ có thể cải thiện tổng
- Giải thích vì sao giá trị bị bỏ không thể nằm trong đáp án
- Thời gian O(n), bộ nhớ O(1)
- Chưa sắp xếp: dùng hash map

## Why it matters
Lý do vì sao nó đúng mới là thứ phân biệt hiểu bài với thuộc bài.

# Question: tp-window-cost
intent: CodeAnalysis
format: SingleChoice
difficulty: 2

## Prompt
Độ phức tạp thời gian của method này với chuỗi độ dài n là bao nhiêu?

```csharp
var seen = new HashSet<char>();
int left = 0, best = 0;
for (int right = 0; right < s.Length; right++)
{
    while (!seen.Add(s[right])) seen.Remove(s[left++]);
    best = Math.Max(best, right - left + 1);
}
```

## Choices
- [ ] O(n²), vì có `while` nằm trong `for` :: Vòng lặp trong không bắt đầu lại từ đầu mỗi lần.
- [x] O(n), vì `left` và `right` mỗi cái đi tới nhiều nhất n lần :: Đúng. Hãy đếm tổng số bước, đừng đếm số tầng vòng lặp.
- [ ] O(log n), vì cửa sổ nhỏ dần :: Mọi ký tự vẫn phải được duyệt qua.

## Answer
Mỗi ký tự được thêm một lần và bị bỏ nhiều nhất một lần, nên tổng cộng có tối đa khoảng 2n bước. Thao tác trên hash set trung bình tốn O(1), nên cả method là O(n).

## Key points
- Đếm tổng công việc, không đếm vòng lặp lồng nhau
- left không bao giờ lùi lại
- Mỗi ký tự vào một lần và ra nhiều nhất một lần

## Why it matters
Câu hỏi thường theo sau một lời giải sliding window.
