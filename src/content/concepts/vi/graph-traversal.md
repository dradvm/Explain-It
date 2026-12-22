---
summary: Đồ thị là tập các đỉnh nối với nhau bằng cạnh. Duyệt theo chiều rộng đi từng lớp bằng queue và tìm được số bước ít nhất, còn duyệt theo chiều sâu đi hết một nhánh bằng stack hoặc đệ quy. Cả hai đều phải nhớ các đỉnh đã thăm.
---

# Lesson

### Đồ thị là gì

Các **đỉnh** nối với nhau bằng **cạnh**: bạn bè trên mạng xã hội, thành phố và đường đi, trang web và liên kết. Cây là một đồ thị có một gốc và không có chu trình.

- **Có hướng**: cạnh có chiều (A theo dõi B). **Vô hướng**: đi được cả hai chiều.
- **Có trọng số**: cạnh có chi phí, như khoảng cách.

Đa số đồ thị được lưu bằng **danh sách kề**, tức là giữ các hàng xóm của từng đỉnh:

```csharp
var graph = new Dictionary<string, List<string>>
{
    ["A"] = ["B", "C"],
    ["B"] = ["A", "D"],
    ["C"] = ["A", "D"],
    ["D"] = ["B", "C", "E"],
    ["E"] = ["D"],
};
```

### Duyệt theo chiều rộng (BFS)

Thăm đỉnh bắt đầu, rồi mọi đỉnh cách một bước, rồi cách hai bước. Nó dùng **queue**.

```csharp
int ShortestSteps(Dictionary<string, List<string>> graph, string start, string goal)
{
    var queue = new Queue<string>([start]);
    var distance = new Dictionary<string, int> { [start] = 0 };   // cũng dùng để đánh dấu đã thăm

    while (queue.Count > 0)
    {
        var node = queue.Dequeue();
        if (node == goal) return distance[node];
        foreach (var next in graph[node])
            if (distance.TryAdd(next, distance[node] + 1))
                queue.Enqueue(next);
    }
    return -1;   // không tới được
}
```

Từ A đến E kết quả là 3. Vì BFS đi từng lớp, lần đầu tiên nó chạm tới một đỉnh chính là theo đường có **ít cạnh nhất**.

### Duyệt theo chiều sâu (DFS)

Đi theo một nhánh xa hết mức, rồi mới lùi lại. Nó dùng đệ quy hoặc **stack**.

```csharp
void Visit(Dictionary<string, List<string>> graph, string node, HashSet<string> visited)
{
    if (!visited.Add(node)) return;      // đã thăm rồi
    foreach (var next in graph[node]) Visit(graph, next, visited);
}
```

### Chọn cái nào?

| Mục tiêu | Dùng |
|---|---|
| Ít bước nhất, cạnh không có trọng số | BFS |
| Có đường đi không? Những đỉnh nào nối với nhau? | Cái nào cũng được |
| Tìm chu trình, sắp thứ tự công việc theo phụ thuộc, thử mọi phương án | DFS |
| Đường rẻ nhất khi có trọng số | Dijkstra: BFS với hàng đợi ưu tiên, trọng số không âm |

Cả hai tốn thời gian **O(V + E)**, với V đỉnh và E cạnh, và bộ nhớ O(V).

### Nhớ các đỉnh đã thăm

Đồ thị có thể có chu trình, nên nếu không có tập đã thăm, bạn sẽ đi vòng mãi. Trong BFS, hãy đánh dấu một đỉnh **khi đưa nó vào queue**, không phải khi lấy ra, nếu không nó có thể bị thêm nhiều lần.

### Lưới ô vuông cũng là đồ thị

Nhiều đề phỏng vấn cho một lưới, như "đếm số hòn đảo". Mỗi ô là một đỉnh và bốn ô kề là các cạnh. Hãy bắt đầu một lượt duyệt từ mỗi ô đất chưa thăm; số lượt duyệt chính là số đảo.

# Common mistakes

- Không có tập đã thăm, gây lặp vô hạn.
- Dùng DFS để tìm đường ngắn nhất. Nó tìm được một đường, chưa chắc là ngắn nhất.
- Đi ra ngoài lưới vì không kiểm tra giới hạn trước.
- Tràn stack do đệ quy sâu trên đồ thị lớn. Hãy tự dùng `Stack<T>`.

# In practice

Bạn vốn đã dùng đồ thị: các package npm phụ thuộc nhau, các bảng nối bằng khoá ngoại, các kiến thức cần học trước trên lộ trình này. Tìm vòng lặp trong các phụ thuộc chính là một lượt duyệt theo chiều sâu.

# Question: gr-bfs-dfs
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
So sánh duyệt theo chiều rộng và theo chiều sâu. Khi nào bạn dùng từng cách?

## Answer
BFS đi từng lớp bằng queue: hết các hàng xóm trước, rồi đến hàng xóm của chúng. Nhờ vậy nó tới mỗi đỉnh bằng ít cạnh nhất, và tôi dùng nó để tìm đường ngắn nhất khi cạnh không có trọng số, như số mối quen biết ít nhất giữa hai người. DFS đi sâu hết mức rồi mới lùi lại, bằng đệ quy hoặc stack. Tôi dùng nó để phát hiện chu trình, sắp thứ tự công việc theo phụ thuộc, hoặc thử mọi tổ hợp. Cả hai thăm mỗi đỉnh và mỗi cạnh một lần, nên thời gian là O(V + E), và cả hai cần tập đã thăm vì đồ thị có thể có chu trình. Về bộ nhớ, BFS có thể phải giữ cả một lớp rộng, còn DFS giữ đường đang đi. Nếu các cạnh có chi phí khác nhau, tôi cần Dijkstra thay cho BFS thường.

## Key points
- BFS: queue, từng lớp, ít cạnh nhất
- DFS: stack hoặc đệ quy, đi sâu trước
- Cả hai O(V + E) và cần tập đã thăm
- Có ví dụ dùng cho từng cách
- Cạnh có trọng số thì cần Dijkstra

## Why it matters
Câu hỏi về đồ thị phổ biến nhất ở mức fresher.

# Question: gr-islands
intent: Application
format: OpenEnded
difficulty: 2
parent: gr-bfs-dfs

## Prompt
Một lưới chứa `1` là đất và `0` là nước. Hãy mô tả cách bạn đếm số hòn đảo, biết các ô nối nhau theo bốn hướng trên, dưới, trái, phải.

## Answer
Tôi coi mỗi ô đất là một đỉnh, nối với các ô đất kề nó. Tôi đi qua từng ô. Khi gặp ô đất chưa thăm, nó thuộc về một đảo mới, nên tôi tăng biến đếm và bắt đầu DFS hoặc BFS từ đó để đánh dấu mọi ô đất nối liền là đã thăm. Các ô đó sẽ không bị đếm lại. Cuối cùng biến đếm là số đảo. Với mỗi ô kề, tôi kiểm tra trước xem nó có nằm trong lưới không, rồi mới xét nó là đất và chưa thăm. Mỗi ô được thăm một lần, nên thời gian là O(số hàng × số cột), và bộ nhớ trong trường hợp xấu nhất cũng vậy. Tôi sẽ hỏi có được sửa lưới không; nếu được, tôi đánh dấu ô đã thăm thành `0` thay vì giữ một tập riêng. Với lưới rất lớn, tôi dùng queue thay cho đệ quy để tránh tràn stack.

## Key points
- Ô là đỉnh, ô kề là cạnh
- Mỗi ô đất chưa thăm mở đầu một đảo mới
- Lượt duyệt đánh dấu cả hòn đảo
- Kiểm tra giới hạn trước khi đọc ô
- O(số hàng × số cột)

## Why it matters
Bài tập rất phổ biến, kiểm tra xem bạn có nhìn ra đồ thị đằng sau cái lưới không.

# Question: gr-shortest
intent: Scenario
format: SingleChoice
difficulty: 1

## Prompt
Trên một mạng xã hội, bạn muốn tìm số mối quan hệ bạn bè ít nhất nối hai người. Cách nào phù hợp?

## Choices
- [ ] DFS, và trả về đường đầu tiên tìm được :: Đường đầu tiên có thể dài hơn nhiều so với đường ngắn nhất.
- [x] BFS từ một người cho đến khi gặp người kia :: Đúng. Nó xét mọi người ở khoảng cách 1, rồi 2, nên lần gặp đầu tiên là ngắn nhất.
- [ ] Sắp xếp mọi người theo tên rồi tìm kiếm nhị phân :: Việc sắp xếp không cho biết ai quen ai.

## Answer
Quan hệ bạn bè không có trọng số, nên đường ngắn nhất là đường ít cạnh nhất. BFS thăm mọi người theo thứ tự khoảng cách, nên có thể dừng ngay khi gặp người cần tìm.

## Key points
- Đường ngắn nhất không trọng số thì dùng BFS
- Các đỉnh được thăm theo thứ tự khoảng cách
- DFS không bảo đảm đường ngắn nhất

## Why it matters
Kiểm tra bạn có chọn thuật toán dựa trên tính chất của nó không.
