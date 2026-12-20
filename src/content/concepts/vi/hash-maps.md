---
summary: Hash map biến một key thành index trong mảng bằng hàm băm, cho tra cứu trung bình O(1). Va chạm và key tốt là những thứ quyết định nó hoạt động tốt hay tệ.
---

# Lesson

Hash map (`Dictionary<TKey, TValue>` trong C#) lưu các cặp key–value và tìm value theo key trong thời gian **trung bình O(1)**, bất kể nó chứa bao nhiêu phần tử.

### Cách nó hoạt động

1. Map giữ một mảng nội bộ gồm các **bucket**.
2. Để lưu một key, nó gọi `key.GetHashCode()`, lấy một số nguyên, và ánh xạ nó tới một index bucket (đại khái `hash % buckets.Length`).
3. Để tra cứu một key, nó làm cùng phép tính, nhảy thẳng tới bucket đó, và so sánh key bằng `Equals`.

```csharp
var stock = new Dictionary<string, int>
{
    ["apple"] = 12,
    ["pear"]  = 0,
};

if (stock.TryGetValue("apple", out var count))
    Console.WriteLine(count); // 12
```

### Va chạm (collision)

Hai key khác nhau có thể rơi vào cùng một bucket. Map xử lý bằng cách giữ nhiều mục trong một bucket và so sánh từng mục bằng `Equals`. Với hàm băm tốt, va chạm hiếm và ngắn. Với hàm băm tệ (ví dụ mọi key đều băm ra 0), mỗi lần tra cứu phải quét một bucket dài và trở thành **O(n)**.

Khi map đầy, nó **resize**: cấp phát một mảng lớn hơn và chèn lại mọi thứ. Lần chèn đó là O(n), nhưng nó đủ hiếm để việc chèn vẫn là O(1) trung bình (amortised).

### Quy tắc cho key

- Nếu hai key `Equals` nhau, chúng **phải** trả về cùng `GetHashCode`.
- Đừng thay đổi key sau khi đã chèn: hash của nó sẽ đổi và map sẽ tìm sai bucket.
- Dùng kiểu bất biến làm key: `string`, `int`, record.

### Những gì hash map không cho bạn

Không có thứ tự (dùng `SortedDictionary` nếu cần) và không tìm nhanh được "các key nằm giữa X và Y".

# Common mistakes

- Override `Equals` mà không override `GetHashCode` cho kiểu key tự định nghĩa.
- Dùng object có thể thay đổi làm key rồi thay đổi nó sau đó.
- Nói tra cứu "luôn là O(1)": trường hợp xấu nhất là O(n).
- Dùng `ContainsKey` rồi indexer thay vì một lần `TryGetValue`.

# In practice

Hash map là công cụ mặc định cho "mình đã gặp cái này chưa?", đếm số lần xuất hiện, nhóm, và cache. Trong phỏng vấn, biến một vòng lặp lồng O(n²) thành O(n) bằng dictionary là cách tối ưu phổ biến nhất.

# Question: hm-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Hash map đạt được tra cứu O(1) thế nào? Điều gì xảy ra khi hai key va chạm?

## Answer
Hash map lưu các mục trong một mảng bucket. Để chèn hoặc tìm một key, nó tính hash code của key và ánh xạ tới một index bucket, nên có thể nhảy thẳng tới đúng chỗ thay vì tìm kiếm. Bên trong bucket, nó so sánh key bằng `Equals`. Va chạm xảy ra khi hai key khác nhau ánh xạ tới cùng một bucket; map giữ cả hai mục trong bucket đó (ví dụ dưới dạng một chuỗi nhỏ) và dùng `Equals` để phân biệt. Với hàm băm tốt, bucket ngắn và tra cứu là O(1) trung bình. Nếu nhiều key va chạm, tra cứu suy giảm dần về O(n). Map còn resize khi đầy, đôi khi tốn O(n) nhưng amortised là O(1).

## Key points
- Hash code ánh xạ tới index bucket
- Nhảy thẳng thay vì tìm kiếm
- Va chạm được xử lý trong bucket bằng `Equals`
- Trung bình O(1), xấu nhất O(n)
- Nhắc tới resize hoặc chi phí amortised

## Why it matters
Hash map giải được rất nhiều bài phỏng vấn; hiểu chúng giúp bạn lý giải lời giải của mình.

# Question: hm-two-sum
intent: Application
format: OpenEnded
difficulty: 2

## Prompt
Cho một mảng số nguyên và một target, trả về index của hai số có tổng bằng target. Mô tả một cách nhanh hơn kiểm tra mọi cặp.

## Answer
Kiểm tra mọi cặp tốn O(n²). Thay vào đó, duyệt mảng một lần và giữ một dictionary từ mỗi giá trị đã gặp tới index của nó. Với mỗi số, tính `target - number`; nếu phần bù đó đã có trong dictionary, đáp án là index của nó và index hiện tại. Nếu không, lưu số hiện tại. Đó là một lượt duyệt, thời gian O(n) và bộ nhớ phụ O(n).

```csharp
int[] TwoSum(int[] nums, int target)
{
    var seen = new Dictionary<int, int>();
    for (int i = 0; i < nums.Length; i++)
    {
        if (seen.TryGetValue(target - nums[i], out var j))
            return new[] { j, i };
        seen[nums[i]] = i;
    }
    return Array.Empty<int>();
}
```

## Key points
- Nêu chi phí vét cạn O(n²)
- Lưu các giá trị đã gặp trong dictionary
- Tra cứu phần bù
- Thời gian O(n), bộ nhớ O(n)

## Why it matters
Ví dụ kinh điển về đổi bộ nhớ lấy tốc độ bằng hash map.

# Question: hm-debug-key
intent: Debugging
format: OpenEnded
difficulty: 3
parent: hm-explain

## Prompt
Một cache dùng class tự định nghĩa `ProductKey` làm key của dictionary. Tra cứu bằng một `ProductKey` mới tạo có cùng giá trị không bao giờ tìm thấy gì. `Equals` đã được override đúng. Nguyên nhân có thể là gì?

## Answer
Có lẽ `GetHashCode` chưa được override, nên nó vẫn dùng hash mặc định dựa trên tham chiếu. Hai object `ProductKey` có giá trị bằng nhau nhận hash code khác nhau, dictionary tìm ở bucket khác, và thậm chí không bao giờ gọi `Equals`. Quy tắc là các object bằng nhau phải có hash code bằng nhau. Sửa bằng cách override `GetHashCode` dùng cùng các trường như `Equals`, ví dụ `HashCode.Combine(Sku, Region)`, hoặc đơn giản biến key thành `record`, thứ sinh ra cả hai. Cũng đảm bảo key là bất biến, để hash của nó không thể thay đổi sau khi chèn.

## Key points
- `GetHashCode` chưa được override
- Hash khác nghĩa là bucket khác, nên không bao giờ tới `Equals`
- Object bằng nhau phải có hash bằng nhau
- Sửa bằng `HashCode.Combine` hoặc record; giữ key bất biến

## Why it matters
Một lỗi thực tế cho thấy bạn hiểu cơ chế, không chỉ API.
