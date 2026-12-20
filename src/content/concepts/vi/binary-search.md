---
summary: Tìm kiếm nhị phân tìm một giá trị trong tập đã sắp xếp bằng cách liên tục chia đôi khoảng tìm kiếm, mất O(log n) bước. Nó chỉ hoạt động trên dữ liệu đã sắp xếp, và các biên của nó rất dễ viết sai.
---

# Lesson

Khi tra một từ trong từ điển, bạn không bắt đầu từ trang một: bạn mở ở giữa, xem từ cần tìm nằm trước hay sau, rồi lặp lại với nửa đó. Đó là **tìm kiếm nhị phân (binary search)**.

```csharp
int BinarySearch(int[] sorted, int target)
{
    int low = 0, high = sorted.Length - 1;
    while (low <= high)
    {
        int mid = low + (high - low) / 2;    // tránh tràn số của (low + high)
        if (sorted[mid] == target) return mid;
        if (sorted[mid] < target) low = mid + 1;
        else high = mid - 1;
    }
    return -1; // không tìm thấy
}
```

Mỗi bước chia đôi khoảng tìm kiếm, nên một triệu phần tử chỉ cần khoảng 20 lần so sánh: **O(log n)**, so với tới một triệu lần khi quét tuyến tính.

### Yêu cầu

- Dữ liệu phải **đã sắp xếp**. Trên dữ liệu chưa sắp xếp, tìm kiếm nhị phân âm thầm trả về kết quả sai.
- Bạn cần **truy cập ngẫu nhiên** theo index (mảng hoặc `List<T>`), không phải danh sách liên kết.

Sắp xếp trước tốn O(n log n), nên với một lần tra cứu trên dữ liệu chưa sắp xếp, quét tuyến tính nhanh hơn. Tìm kiếm nhị phân có lợi khi bạn tìm nhiều lần trên cùng dữ liệu đã sắp xếp.

### Viết đúng các biên

Phần lớn lỗi là lỗi lệch một (off-by-one):

- `while (low <= high)`, không phải `<`, nếu không phần tử cuối cùng còn lại không bao giờ được kiểm tra.
- `low = mid + 1` và `high = mid - 1`, nếu không vòng lặp có thể kẹt mãi ở cùng một `mid`.

### Có sẵn

`Array.BinarySearch` và `List<T>.BinarySearch` có sẵn. Nếu không tìm thấy giá trị, chúng trả về một số âm mà phần bù bit (`~result`) là index nơi giá trị sẽ được chèn vào.

### Không chỉ với mảng

Ý tưởng "chia đôi không gian tìm kiếm mỗi bước" cũng giải được các bài như tìm phiên bản lỗi đầu tiên trong một loạt bản phát hành, hoặc giá trị nhỏ nhất thoả mãn một điều kiện.

# Common mistakes

- Dùng tìm kiếm nhị phân trên dữ liệu chưa sắp xếp.
- Lỗi lệch một trong điều kiện vòng lặp hoặc phép cập nhật, gây vòng lặp vô hạn hoặc bỏ sót phần tử.
- Sắp xếp chỉ để tìm một lần.

# In practice

Database dùng cùng ý tưởng chia đôi trong index. `git bisect` dùng nó để tìm commit nào gây ra lỗi. Trong phỏng vấn, đây là câu hỏi code phổ biến và được ưa chuộng để kiểm tra việc xử lý biên cẩn thận.

# Question: bs-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Tìm kiếm nhị phân hoạt động thế nào, độ phức tạp là bao nhiêu, và nó yêu cầu gì?

## Answer
Tìm kiếm nhị phân xem phần tử ở giữa của một khoảng đã sắp xếp. Nếu đó là giá trị cần tìm, nó dừng; nếu giá trị cần tìm lớn hơn, nó tiếp tục ở nửa bên phải, ngược lại ở nửa bên trái. Mỗi bước chia đôi khoảng còn lại, nên nó cần O(log n) lần so sánh, khoảng 20 lần cho một triệu phần tử. Nó yêu cầu dữ liệu đã sắp xếp và hỗ trợ truy cập nhanh theo index, như mảng. Trên dữ liệu chưa sắp xếp nó cho kết quả sai, và sắp xếp chỉ để tìm một lần tốn hơn cả quét tuyến tính.

## Key points
- So sánh với phần tử giữa, loại bỏ một nửa
- O(log n)
- Yêu cầu dữ liệu đã sắp xếp và truy cập theo index
- Sắp xếp chỉ để tìm một lần là không đáng

## Why it matters
Một thuật toán nền tảng và câu hỏi viết code trên bảng phổ biến.

# Question: bs-bug
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
Đoạn tìm kiếm nhị phân này đôi khi lặp vô hạn. Vì sao?

```csharp
int low = 0, high = arr.Length - 1;
while (low < high)
{
    int mid = (low + high) / 2;
    if (arr[mid] < target) low = mid;
    else high = mid;
}
return arr[low] == target ? low : -1;
```

## Answer
Khi `arr[mid] < target`, nó đặt `low = mid` thay vì `mid + 1`. Khi `low` và `high` kề nhau, ví dụ `low = 4` và `high = 5`, `mid` lại là 4, và `low` vẫn là 4, nên khoảng không bao giờ thu hẹp và vòng lặp không bao giờ kết thúc. Cách sửa là `low = mid + 1`, vì đã biết `mid` quá nhỏ. Với thay đổi đó và `high = mid`, vòng lặp luôn thu hẹp khoảng và tìm ra vị trí đầu tiên không nhỏ hơn giá trị cần tìm. Ngoài ra, `(low + high) / 2` có thể tràn số với mảng cực lớn; `low + (high - low) / 2` an toàn hơn.

## Key points
- `low = mid` không loại bỏ phần tử đã kiểm tra
- Biên kề nhau khiến khoảng ngừng thu hẹp
- Sửa: `low = mid + 1`
- Nhắc tới cách tính điểm giữa tránh tràn số

## Why it matters
Lỗi biên chính là điều người phỏng vấn để ý khi hỏi tìm kiếm nhị phân.
