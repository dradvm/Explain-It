---
summary: C# được biên dịch thành Intermediate Language, không phải mã máy. Lúc chạy, trình biên dịch JIT của CLR biến IL thành mã native, và CLR quản lý bộ nhớ, kiểu dữ liệu và exception. Đó là ý nghĩa của "managed code".
---

# Lesson

"Chuyện gì xảy ra khi bạn chạy một chương trình C#?" là câu hỏi kinh điển cho fresher .NET. Câu trả lời có hai bước biên dịch.

### 1. Build: C# thành IL

Trình biên dịch C# (Roslyn) **không** tạo ra mã máy. Nó tạo ra **IL** (Intermediate Language, còn gọi là MSIL hoặc CIL) cùng **metadata** mô tả mọi kiểu và method, đóng gói trong một assembly (file `.dll` hoặc `.exe`).

IL không phụ thuộc CPU, và mọi ngôn ngữ .NET (C#, F#, VB) đều biên dịch thành nó, đó là lý do chúng dùng được thư viện của nhau.

### 2. Run: IL thành mã native

**CLR** (Common Language Runtime) nạp assembly. Lần đầu một method được gọi, trình biên dịch **JIT** (just-in-time) dịch IL của nó thành mã máy native cho CPU hiện tại, rồi lưu đệm cho phần còn lại của lần chạy. .NET hiện đại còn JIT lại các method chạy nhiều với mức tối ưu cao hơn (tiered compilation).

```text
  C# source ──compiler──▶ IL + metadata (.dll) ──JIT at runtime──▶ native code
```

### CLR làm gì ngoài JIT

- **Quản lý bộ nhớ:** cấp phát object và giải phóng chúng bằng **garbage collector**.
- **An toàn kiểu:** kiểm tra ép kiểu và giới hạn mảng, nên bạn nhận exception thay vì làm hỏng bộ nhớ.
- **Xử lý exception** xuyên suốt call stack.
- Quản lý thread, kiểm tra bảo mật và nạp assembly.

Code chạy dưới sự kiểm soát của CLR là **managed code**. Code chạy trực tiếp trên hệ điều hành bên ngoài nó, như một DLL C++, là **unmanaged code**; gọi nó cần interop, và bạn phải tự giải phóng tài nguyên của nó.

### Thuật ngữ liên quan

- **.NET (Core/5+)** là runtime và thư viện đa nền tảng; **.NET Framework** là phiên bản cũ chỉ chạy trên Windows.
- **BCL** (base class library) là thư viện chuẩn: `System.String`, `List<T>`, `HttpClient`.
- Biên dịch **AOT** (ahead-of-time), như Native AOT, biên dịch thành mã native lúc build để khởi động nhanh hơn, đổi lại mất đi một phần linh hoạt.

# Common mistakes

- Nói rằng C# biên dịch thẳng ra mã máy.
- Nhầm lẫn CLR (runtime) với trình biên dịch C#.
- Nghĩ "managed" nghĩa là code thông dịch chậm: kết quả của JIT là mã native thật.

# In practice

Hằng ngày bạn hiếm khi nghĩ về IL, nhưng nó giải thích vì sao request đầu tiên tới một web app vừa khởi động chậm hơn (JIT đang khởi động), vì sao các ngôn ngữ .NET tương thích với nhau, và vì sao công cụ có thể kiểm tra hoặc dịch ngược assembly.

# Question: clr-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Điều gì xảy ra từ lúc viết code C# đến lúc nó chạy trên CPU? Giải thích IL, CLR và JIT.

## Answer
Trình biên dịch C# biên dịch mã nguồn thành Intermediate Language, một tập lệnh không phụ thuộc CPU, cùng metadata về các kiểu, lưu trong một assembly như file `.dll`. Khi chương trình chạy, Common Language Runtime nạp assembly đó, và trình biên dịch just-in-time dịch IL của mỗi method thành mã máy native ở lần đầu method được gọi, lưu đệm cho các lần gọi sau. CLR còn quản lý bộ nhớ qua garbage collector, đảm bảo an toàn kiểu và xử lý exception. Code chạy dưới CLR như vậy được gọi là managed code.

## Key points
- C# biên dịch thành IL, không phải mã máy
- CLR nạp và chạy assembly
- JIT biên dịch IL thành mã native ở lần gọi đầu
- CLR còn quản lý bộ nhớ và an toàn kiểu

## Why it matters
Câu mở đầu tiêu chuẩn trong phỏng vấn .NET để kiểm tra bạn hiểu nền tảng của mình.

# Question: clr-managed
intent: Comparison
format: SingleChoice
difficulty: 2
parent: clr-explain

## Prompt
Khác biệt chính giữa managed code và unmanaged code là gì?

## Choices
- [ ] Managed code được thông dịch từng dòng; unmanaged code được biên dịch :: Managed code được JIT biên dịch thành mã native.
- [x] Managed code chạy dưới CLR, thứ lo bộ nhớ và an toàn kiểu; unmanaged code chạy bên ngoài và tự quản lý bộ nhớ :: Đúng. Đó cũng là lý do tài nguyên unmanaged cần được dọn dẹp tường minh.
- [ ] Không thể gọi unmanaged code từ C# :: Có thể, thông qua interop như P/Invoke.

## Answer
Managed code thực thi dưới sự kiểm soát của CLR, thứ cấp phát và thu gom bộ nhớ, đồng thời đảm bảo an toàn kiểu. Unmanaged code, như thư viện native C hay C++, chạy trực tiếp trên hệ điều hành và phải tự quản lý bộ nhớ; C# vẫn gọi được nó qua interop.

## Key points
- Managed code chạy dưới CLR
- Unmanaged code tự quản lý bộ nhớ

## Why it matters
Một câu hỏi tiếp theo thường gặp, dẫn tới garbage collection và `IDisposable`.
