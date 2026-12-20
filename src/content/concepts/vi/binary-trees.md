---
summary: Cây nhị phân là cấu trúc mà mỗi node có tối đa hai con. Cây nhị phân tìm kiếm giữ giá trị nhỏ hơn ở bên trái và lớn hơn ở bên phải, giúp tìm kiếm nhanh khi cây còn cân bằng.
---

# Lesson

Một **cây (tree)** là hệ phân cấp các node: một **gốc (root)**, mỗi node có các con, và các node không có con gọi là **lá (leaf)**. Trong **cây nhị phân (binary tree)**, mỗi node có tối đa hai con: trái và phải.

```csharp
public class Node
{
    public int Value;
    public Node? Left, Right;
}
```

### Cây nhị phân tìm kiếm (BST)

BST thêm một quy tắc: với mọi node, mọi giá trị trong cây con **bên trái** đều nhỏ hơn và mọi giá trị trong cây con **bên phải** đều lớn hơn.

```text
        8
      /   \
     3     10
    / \      \
   1   6      14
```

Để tìm 6: bắt đầu ở 8, sang trái (6 < 8) tới 3, sang phải (6 > 3) tới 6. Mỗi bước loại bỏ một nửa phần cây còn lại, nên tìm kiếm, chèn và xoá là **O(log n)**, miễn là cây **cân bằng**.

### Cân bằng rất quan trọng

Chèn lần lượt 1, 2, 3, 4, 5 vào một BST thường và mọi node đều sang phải: cây trở thành danh sách liên kết và các thao tác thoái hoá thành **O(n)**. Cây tự cân bằng (red-black, AVL) khắc phục điều này. Trong .NET, `SortedDictionary<TKey, TValue>` và `SortedSet<T>` là cây cân bằng.

### Duyệt cây

Cây có tính đệ quy tự nhiên: mỗi con lại là gốc của một cây nhỏ hơn.

```csharp
void InOrder(Node? node, List<int> output)
{
    if (node is null) return;          // trường hợp cơ sở
    InOrder(node.Left, output);
    output.Add(node.Value);
    InOrder(node.Right, output);
}
```

- **In-order** (trái, node, phải) duyệt các giá trị của BST theo thứ tự tăng dần.
- **Pre-order** (node, trái, phải) và **post-order** (trái, phải, node) là các thứ tự duyệt theo chiều sâu khác.
- **Duyệt theo chiều rộng** (từng tầng một) dùng hàng đợi.

# Common mistakes

- Khẳng định thao tác BST luôn là O(log n), quên trường hợp xấu nhất khi cây mất cân bằng.
- Chỉ kiểm tra quy tắc BST với con trực tiếp thay vì cả cây con.
- Quên trường hợp cơ sở null trong phép duyệt đệ quy.

# In practice

Ở chỗ làm bạn hiếm khi tự viết cây, nhưng cây có ở khắp nơi: DOM, cấu trúc thư mục, JSON, sơ đồ tổ chức, và index của database (B-tree, một họ hàng "rộng" hơn của BST). Hiểu chúng giải thích vì sao tra cứu có index lại nhanh.

# Question: bt-explain
intent: Conceptual
format: OpenEnded
difficulty: 2

## Prompt
Cây nhị phân tìm kiếm là gì, và vì sao các thao tác của nó là O(log n)? Khi nào thì không?

## Answer
Cây nhị phân tìm kiếm là cây nhị phân mà với mọi node, mọi giá trị ở cây con bên trái đều nhỏ hơn và mọi giá trị ở cây con bên phải đều lớn hơn. Khi tìm kiếm, bạn so sánh với node hiện tại rồi sang trái hoặc phải, loại bỏ khoảng một nửa số node còn lại ở mỗi bước khi cây cân bằng, nên tìm kiếm, chèn và xoá mất O(log n). Nếu cây mất cân bằng, ví dụ khi chèn các giá trị đã sắp xếp vào một BST thường, nó thoái hoá thành một chuỗi và các thao tác thành O(n). Cây tự cân bằng như red-black tree, được `SortedDictionary` dùng, giữ cho cây cân bằng.

## Key points
- Quy tắc trái nhỏ hơn, phải lớn hơn
- Mỗi lần so sánh loại bỏ một nửa khi cân bằng
- Chèn dữ liệu đã sắp xếp thoái hoá thành O(n)
- Nhắc tới cây tự cân bằng

## Why it matters
Cây là nền tảng của index database và nhiều câu hỏi thuật toán.

# Question: bt-traversal
intent: CodeAnalysis
format: PredictOutput
difficulty: 2

## Prompt
Với cây trong bài học (gốc 8; con trái 3 có các con 1 và 6; con phải 10 có con phải 14), phép duyệt in-order cho ra gì?

## Choices
- [ ] `8 3 1 6 10 14` :: Đó là pre-order: node trước, rồi trái, rồi phải.
- [x] `1 3 6 8 10 14` :: In-order duyệt trái, node, phải, cho ra các giá trị của BST theo thứ tự tăng dần.
- [ ] `1 6 3 14 10 8` :: Đó là post-order: các con trước node.

## Answer
`1 3 6 8 10 14`. Duyệt in-order đi qua cây con bên trái, rồi node, rồi cây con bên phải; với cây nhị phân tìm kiếm, điều đó cho ra các giá trị theo thứ tự tăng dần.

## Key points
- In-order là trái, node, phải
- Cho thứ tự tăng dần với BST

## Why it matters
Một bài kiểm tra nhanh về hiểu biết duyệt đệ quy.
