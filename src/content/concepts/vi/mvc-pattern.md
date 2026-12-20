---
summary: MVC chia ứng dụng web thành Model (dữ liệu và nghiệp vụ), View (HTML) và Controller (xử lý request và chọn response). ASP.NET Core có MVC với view, Razor Pages cho ứng dụng tập trung vào trang, và Web API controller trả JSON cho một frontend tách riêng.
---

# Lesson

**MVC (Model-View-Controller)** là một pattern để tách trách nhiệm trong ứng dụng web:

- **Model:** dữ liệu và quy tắc nghiệp vụ, như `Product`, `Order`, và các service xử lý chúng.
- **View:** phần hiển thị, một template HTML trình bày model.
- **Controller:** nhận request, gọi model hoặc service, rồi chọn thứ để trả về.

```text
Browser ──request──▶ Controller ──dùng──▶ Model / service
   ▲                     │
   └────── HTML ◀── View ◀┘ (controller truyền view model)
```

### MVC với view

```csharp
public class ProductsController(IProductService products) : Controller
{
    public async Task<IActionResult> Details(int id)
    {
        var product = await products.GetAsync(id);
        if (product is null) return NotFound();
        return View(new ProductDetailsViewModel(product));   // render Views/Products/Details.cshtml
    }
}
```

```html
@model ProductDetailsViewModel
<h1>@Model.Name</h1>
<p>@Model.Price.ToString("N0") ₫</p>
```

Server render ra HTML hoàn chỉnh. Razor mặc định encode output, giúp chống XSS.

### Razor Pages

Với ứng dụng xoay quanh từng trang (form, màn hình quản trị), **Razor Pages** đặt markup và code xử lý của mỗi trang cạnh nhau (`Edit.cshtml` + `Edit.cshtml.cs` với `OnGet`/`OnPost`). Nó vẫn mang tinh thần MVC, chỉ là tổ chức theo trang thay vì theo controller.

### Web API

Khi frontend là một ứng dụng riêng (React, mobile), controller kế thừa `ControllerBase`, gắn `[ApiController]` và trả về **dữ liệu** (JSON) thay vì view. Phần "View" chuyển sang phía client.

| | MVC với view | Razor Pages | Web API |
|---|---|---|---|
| Trả về | HTML | HTML | JSON |
| Tổ chức theo | Controller + view | Trang | Controller hoặc minimal endpoint |
| Client điển hình | Trình duyệt | Trình duyệt | SPA, mobile, service khác |

### View model

Hãy truyền một **view model** được thiết kế cho màn hình, không phải entity của database. Nó tránh lộ trường dữ liệu, over-posting và bất ngờ từ lazy loading, giống hệt DTO trong API.

# Common mistakes

- Đặt logic nghiệp vụ trong controller ("fat controller") thay vì trong model hoặc service.
- Truyền thẳng entity EF ra view hoặc bind form trực tiếp vào entity.
- Nghĩ MVC và Web API không liên quan: Web API chính là mô hình controller đó nhưng trả về dữ liệu.
- Dùng `@Html.Raw` với dữ liệu người dùng nhập, làm tắt encode và mở ra lỗ hổng XSS.

# In practice

Project mới có frontend React thường xây Web API. Nhiều công ty vẫn vận hành các ứng dụng MVC hoặc Razor Pages lớn, nhất là công cụ nội bộ, nên người phỏng vấn hay hỏi bạn giải thích pattern này và khác gì so với API.

# Question: mvc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Hãy giải thích pattern MVC và một request đi qua ứng dụng ASP.NET Core MVC như thế nào.

## Answer
MVC tách ứng dụng thành Model, là dữ liệu và quy tắc nghiệp vụ; View, phần render giao diện, trong ASP.NET Core là template Razor; và Controller, phần xử lý request. Khi request đến, routing chọn một action của controller. Action dùng service và model để làm việc, ví dụ tải một sản phẩm, tạo view model và trả về `View(model)`. View Razor render HTML từ model đó và response quay về trình duyệt. Lợi ích là tách biệt mối quan tâm: phần hiển thị, phần xử lý request và logic nghiệp vụ có thể thay đổi và kiểm thử độc lập.

## Key points
- Trách nhiệm của Model, View, Controller
- Routing chọn action
- Controller dùng service, truyền view model
- View render HTML
- Lợi ích: tách biệt mối quan tâm

## Why it matters
Câu hỏi kinh điển, nhất là ở các công ty đang có ứng dụng MVC.

# Question: mvc-vs-api
intent: Comparison
format: OpenEnded
difficulty: 2
parent: mvc-explain

## Prompt
Controller MVC trả về view và Web API controller khác nhau thế nào? Khi nào bạn chọn mỗi loại?

## Answer
Controller MVC kế thừa `Controller` và thường trả về view: server render toàn bộ trang HTML bằng Razor, phù hợp với website render phía server, công cụ quản trị và ứng dụng cần SEO hoặc triển khai đơn giản. Web API controller kế thừa `ControllerBase`, dùng `[ApiController]` và trả về dữ liệu như JSON kèm mã trạng thái phù hợp, để phần hiển thị cho một client riêng như ứng dụng React hay mobile, và có thể phục vụ nhiều client cùng lúc. Tôi chọn MVC hoặc Razor Pages cho công cụ nội bộ chủ yếu là form do một team .NET nhỏ làm, và chọn Web API khi có SPA, ứng dụng mobile hoặc service khác cần dùng dữ liệu.

## Key points
- Controller và ControllerBase, view và dữ liệu
- HTML render phía server và JSON cho client riêng
- Trường hợp phù hợp cho mỗi loại

## Why it matters
Cho thấy bạn chọn được kiến trúc phù hợp với tình huống.
