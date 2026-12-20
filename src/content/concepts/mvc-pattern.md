---
summary: MVC splits a web app into Models (data and rules), Views (HTML) and Controllers (handle requests and choose a response). ASP.NET Core offers MVC with views, Razor Pages for page-focused apps, and Web API controllers that return JSON for a separate front end.
related: separation-of-concerns, controllers-vs-minimal-apis, csr-vs-ssr
---

# Lesson

**MVC (Model-View-Controller)** is a pattern for separating a web application's responsibilities:

- **Model:** the data and business rules, such as `Product`, `Order`, and the services that work on them.
- **View:** the presentation, an HTML template that displays a model.
- **Controller:** receives the request, calls the model or services, and chooses what to return.

```text
Browser ──request──▶ Controller ──uses──▶ Model / services
   ▲                     │
   └────── HTML ◀── View ◀┘ (controller passes a view model)
```

### MVC with views

```csharp
public class ProductsController(IProductService products) : Controller
{
    public async Task<IActionResult> Details(int id)
    {
        var product = await products.GetAsync(id);
        if (product is null) return NotFound();
        return View(new ProductDetailsViewModel(product));   // renders Views/Products/Details.cshtml
    }
}
```

```html
@model ProductDetailsViewModel
<h1>@Model.Name</h1>
<p>@Model.Price.ToString("N0") ₫</p>
```

The server renders complete HTML. Razor encodes output by default, which protects against XSS.

### Razor Pages

For page-centred apps (forms, admin screens), **Razor Pages** puts each page's markup and handler code together (`Edit.cshtml` + `Edit.cshtml.cs` with `OnGet`/`OnPost`). It is still MVC-like, just organised by page instead of by controller.

### Web API

When the front end is a separate app (React, mobile), controllers inherit `ControllerBase`, are marked `[ApiController]`, and return **data** (JSON) instead of views. The "View" moves to the client.

| | MVC with views | Razor Pages | Web API |
|---|---|---|---|
| Returns | HTML | HTML | JSON |
| Organised by | Controller + views | Page | Controller or minimal endpoints |
| Typical client | Browser | Browser | SPA, mobile, other services |

### View models

Pass a **view model** shaped for the screen, not the database entity. It avoids leaking fields, over-posting and lazy-loading surprises, exactly like DTOs in an API.

# Common mistakes

- Putting business logic in controllers ("fat controllers") instead of models or services.
- Passing EF entities straight to views or binding forms directly to them.
- Thinking MVC and Web API are unrelated: Web API is the same controller model returning data.
- Using `@Html.Raw` on user input, which disables encoding and opens XSS.

# In practice

New projects with a React front end usually build a Web API. Many companies still run large MVC or Razor Pages apps, especially internal tools, so interviewers ask you to explain the pattern and how it differs from an API.

# Question: mvc-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Explain the MVC pattern and how a request flows through an ASP.NET Core MVC app.

## Answer
MVC separates an application into the Model, which is the data and business rules; the View, which renders the user interface, in ASP.NET Core a Razor template; and the Controller, which handles requests. When a request comes in, routing selects a controller action. The action uses services and models to do the work, such as loading a product, builds a view model and returns `View(model)`. The Razor view renders HTML from that model, and the response goes back to the browser. The benefit is separation of concerns: presentation, request handling and business logic can change and be tested independently.

## Key points
- Model, View, Controller responsibilities
- Routing selects the action
- Controller uses services, passes a view model
- View renders HTML
- Benefit: separation of concerns

## Why it matters
A classic question, especially at companies with existing MVC applications.

# Question: mvc-vs-api
intent: Comparison
format: OpenEnded
difficulty: 2
parent: mvc-explain

## Prompt
What is the difference between an MVC controller returning views and a Web API controller? When would you choose each?

## Answer
An MVC controller inherits `Controller` and usually returns views: the server renders the whole HTML page with Razor, which suits server-rendered sites, admin tools and apps where SEO and simple deployment matter. A Web API controller inherits `ControllerBase`, uses `[ApiController]`, and returns data such as JSON with proper status codes, leaving presentation to a separate client like a React app or a mobile app, and it can serve many clients at once. I would choose MVC or Razor Pages for a mostly form-based internal tool built by a small .NET team, and a Web API when there is a SPA, a mobile app, or other services consuming the data.

## Key points
- Controller vs ControllerBase, views vs data
- Server-rendered HTML vs JSON for separate clients
- Suitable use cases for each

## Why it matters
Shows you can pick an architecture for the situation.
