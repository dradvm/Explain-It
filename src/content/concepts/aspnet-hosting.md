---
summary: Program.cs builds the app in two phases, registering services and then configuring the request pipeline. Kestrel is the built-in web server, often placed behind a reverse proxy, and the environment decides which settings load.
related: middleware-pipeline, configuration-options, service-lifetimes, deploy-fullstack
---

# Lesson

A new ASP.NET Core project starts with one file, `Program.cs`, in two phases:

```csharp
var builder = WebApplication.CreateBuilder(args);

// Phase 1: register services in the DI container
builder.Services.AddControllers();
builder.Services.AddDbContext<ShopDbContext>(o =>
    o.UseSqlServer(builder.Configuration.GetConnectionString("Shop")));
builder.Services.AddScoped<IOrderService, OrderService>();

var app = builder.Build();   // the container is locked after this

// Phase 2: configure the middleware pipeline, in order
if (app.Environment.IsDevelopment()) app.UseSwagger();
app.UseHttpsRedirection();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

app.Run();                   // start listening for requests
```

### What `CreateBuilder` sets up for you

- **Configuration** from `appsettings.json`, `appsettings.{Environment}.json`, user secrets (in Development), environment variables and command-line arguments, with later sources overriding earlier ones.
- **Logging** to the console and debug output.
- The **DI container**.
- **Kestrel**, the cross-platform web server built into ASP.NET Core.

### Kestrel and reverse proxies

Kestrel is fast and can face the internet directly, but production setups often put a **reverse proxy** in front: IIS on Windows, Nginx, a cloud load balancer, or a container ingress. The proxy handles TLS certificates, load balancing across instances and static files, then forwards requests to Kestrel. Behind a proxy, add `UseForwardedHeaders` so the app sees the real client IP and scheme.

### Environments

`ASPNETCORE_ENVIRONMENT` is usually `Development`, `Staging` or `Production`. It decides which `appsettings.{Environment}.json` loads and lets code branch: the developer exception page and Swagger only in Development, for example. If it is not set, the default is **Production**.

### The generic host

Under the hood, `WebApplication` is built on the .NET **generic host**, which also runs console workers and background services. It manages startup, graceful shutdown, configuration, logging and DI the same way for every kind of app.

# Common mistakes

- Registering services after `builder.Build()`, which throws.
- Putting middleware in the wrong order, such as `UseAuthorization` before `UseAuthentication`.
- Leaving the developer exception page or Swagger enabled in Production.
- Committing secrets in `appsettings.json` instead of user secrets or environment variables.

# In practice

When you join a project, `Program.cs` is the map: it lists every service, the configuration sources and the pipeline order. Reading it first tells you how the app is put together.

# Question: host-program
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Walk through what a typical ASP.NET Core `Program.cs` does, from `CreateBuilder` to `Run`.

## Answer
`WebApplication.CreateBuilder` creates a builder with sensible defaults: configuration loaded from appsettings files, environment-specific files, user secrets in Development, environment variables and command-line arguments; logging; the DI container; and the Kestrel web server. Then we register services on `builder.Services`, such as controllers, the `DbContext` and our own services with their lifetimes. `builder.Build()` creates the app, after which the container can no longer change. Next we configure the middleware pipeline in order: exception handling, HTTPS redirection, authentication, authorization and endpoint mapping such as `MapControllers`. Finally `app.Run()` starts Kestrel listening for requests.

## Key points
- Builder sets up configuration, logging, DI and Kestrel
- Register services before Build
- Configure middleware in order after Build
- Run starts listening

## Why it matters
Shows you understand how an ASP.NET Core app is assembled, not just how to write a controller.

# Question: host-kestrel
intent: Conceptual
format: SingleChoice
difficulty: 2
parent: host-program

## Prompt
Why do production deployments often put a reverse proxy such as Nginx, IIS or a cloud load balancer in front of Kestrel?

## Choices
- [ ] Kestrel cannot handle HTTP requests on its own :: Kestrel is a full web server and can serve requests directly.
- [x] The proxy handles concerns like TLS termination, load balancing across instances and protection at the edge, then forwards to Kestrel :: Right. The app then needs forwarded headers to see the real client IP and scheme.
- [ ] Kestrel only works on Windows :: Kestrel is cross-platform.

## Answer
A reverse proxy takes care of edge concerns: TLS certificates, distributing traffic across several app instances, request limits and sometimes static files and caching. Kestrel stays focused on running the app. Behind a proxy, `UseForwardedHeaders` lets the app see the original client IP and HTTPS scheme.

## Key points
- Kestrel is a capable built-in server
- The proxy handles TLS, load balancing and the edge

## Why it matters
Connects the code to how apps are actually deployed.

# Question: host-env
intent: Debugging
format: OpenEnded
difficulty: 2

## Prompt
An app works locally, but after deployment it cannot connect to the database, and the logs show it is using the connection string from `appsettings.json` rather than the one in `appsettings.Development.json`. Nobody set any environment variables on the server. What is going on?

## Answer
`ASPNETCORE_ENVIRONMENT` was not set on the server, so it defaults to Production. In Production, `appsettings.Development.json` is not loaded; only `appsettings.json` and any `appsettings.Production.json` apply. Locally, launchSettings.json sets the environment to Development, which is why it worked there. The fix is not to set Production servers to Development, which would also enable development-only features. Instead, provide the production connection string the proper way: an environment variable such as `ConnectionStrings__Shop` set in the hosting platform (Render or Railway, for example), a secret store, or `appsettings.Production.json` without committed secrets.

## Key points
- Environment defaults to Production when unset
- Development settings file is not loaded in Production
- launchSettings.json sets Development locally
- Supply production config via environment variables or a secret store

## Why it matters
A very common first-deployment problem.
