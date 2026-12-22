---
summary: A common way to deploy a React and ASP.NET Core project is the front end on Vercel and the API and database on Render or Railway. The hard parts are the same anywhere: the port, environment variables, CORS and the database connection.
prerequisites: aspnet-hosting, cors
related: docker-basics, environments-secrets, react-router, csr-vs-ssr
---

# Lesson

### Two different things to host

- A built **React app** is static files. It needs a CDN, not a server.
- An **API** is a process that runs all the time and needs a port, memory and a database.

That is why many projects use two hosts:

```text
Browser -> Vercel (React static files, CDN)
        -> Render or Railway (ASP.NET Core API) -> PostgreSQL on the same platform
```

### Choosing a platform

| | Vercel | Render | Railway |
|---|---|---|---|
| Best at | Front ends, Next.js, short functions | Long-running APIs, workers, databases | APIs, workers and databases in one project |
| .NET API | No built-in .NET runtime (containers are in beta) | With a Dockerfile | Automatic, or with a Dockerfile |
| Deploys | Every push, with preview URLs | On push, or after CI passes | On push, or after CI passes |
| Watch out for | Functions are not a home for background work | Free services sleep when idle | Usage-based cost |

These are **platforms as a service** (PaaS): you give them code, and they handle servers, HTTPS and restarts. For comparison, Azure App Service is a similar idea, while AWS ECS gives you more control and more to configure. Plans and limits change, so check the current pricing page.

### Step by step

1. **Database**: create PostgreSQL on Render or Railway. Neither offers managed SQL Server, so with EF Core use the `Npgsql.EntityFrameworkCore.PostgreSQL` provider.
2. **API**: connect the repository and add a Dockerfile. Set `ConnectionStrings__Shop` and `Cors__Origin`, and set the health check path to `/health`.
3. **Front end**: import the repository in Vercel, set the root directory to `web`, and set `VITE_API_URL` to the API's address.
4. **CORS**: allow the front end's exact origin in the API.

```csharp
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p
    .WithOrigins(builder.Configuration["Cors:Origin"]!)   // https://shop.vercel.app, no trailing slash
    .AllowAnyHeader()
    .AllowAnyMethod()));
```

**SPA routes**: if you use browser URLs such as `/orders/15`, add a rewrite in `vercel.json` so a refresh does not return 404:

```json
{ "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }] }
```

### The connection string trap

Platforms show the database address as a URL: `postgresql://user:pass@host:5432/shop`. Npgsql expects key-value pairs: `Host=host;Port=5432;Database=shop;Username=user;Password=pass`. Build that form from the separate values the platform gives you, and use the **internal** address when the API and database are on the same platform.

### Free plans have a price

On Render, a free web service sleeps after 15 minutes without traffic, and the next request waits about a minute. Free Render databases expire 30 days after creation. That is fine for a demo. Open the site a few minutes before your interview.

# Common mistakes

- Leaving `http://localhost:5000` in the front end's production build.
- Using `AllowAnyOrigin` to make a CORS error go away instead of listing the real origin.
- Expecting a serverless function to run a background job or hold data in memory.
- Pasting a `postgresql://` URL into a .NET connection string.
- Choosing a complex cloud setup for a small project, then being unable to explain it.

# In practice

A simple deployment you can explain completely is worth more in an interview than a large cloud diagram you copied. Know why each piece is where it is, and what you would change if traffic grew.

# Question: plat-choose
intent: Design
format: OpenEnded
difficulty: 2

## Prompt
You have a React front end built with Vite, an ASP.NET Core API and a PostgreSQL database. Where would you host each part for a small project, and why?

## Answer
I would put the React app on Vercel. After the build it is only static files, so a CDN serves it well, and every pull request gets a preview URL. The API is a long-running process, so I would put it on Render or Railway, using a Dockerfile, because Vercel has no built-in .NET runtime and is designed around short functions. The PostgreSQL database goes on the same platform and region as the API, so they talk over a private network with low latency. I then set the API address in the front end, the connection string and allowed origin in the API, and a health check path. The trade-offs are less control than on AWS or Azure, and cold starts on free plans. For a small project I accept those, and because the API is a Docker image I can move it later.

## Key points
- Static front end on a CDN such as Vercel
- Long-running API on Render or Railway with Docker
- Database close to the API, on a private network
- Configuration connects them: API URL, CORS, connection string
- Honest trade-offs and a way out

## Mistakes
- Naming a platform without a reason
- Choosing Kubernetes for a small project

## Why it matters
"How did you deploy it?" follows almost every project walkthrough.

# Question: plat-cors-live
intent: Debugging
format: OpenEnded
difficulty: 2
parent: plat-choose

## Prompt
Locally everything works. After deployment, the React app on Vercel loads, but every API call fails. How do you find the cause?

## Answer
I open the browser's Network tab and look at one failing request. First, the URL: if it still points to `localhost`, `VITE_API_URL` was not set when Vercel built the app. Vite puts that value into the bundle at build time, so I set it and redeploy. If the URL is right but the console shows a CORS error, I compare the page's origin with the one the API allows; `https`, the exact domain and a trailing slash all matter. A server error can also look like a CORS error, because an error response may lack the CORS headers, so I check the API logs too. If the request hangs for about a minute and then works, the free service was asleep. If it returns 500, the logs usually show a missing variable or a wrong connection string.

## Key points
- Start with the actual request in the Network tab
- Wrong URL: a build-time variable, so redeploy
- CORS: compare exact origins
- Check the API logs for 500 errors and missing configuration
- Consider a cold start

## Why it matters
Tests whether you investigate in order or change settings at random.

# Question: plat-worker
intent: Application
format: SingleChoice
difficulty: 2

## Prompt
Your app must process a queue of emails continuously. Where should that code run?

## Choices
- [ ] In a Vercel function that loops forever :: Functions have a time limit and are meant to answer a request and finish.
- [x] In a background worker or always-on service on Render or Railway :: Right. The work needs a process that keeps running.
- [ ] In the React app, with `setInterval` :: It stops when the user closes the tab, and it would expose your email credentials.

## Answer
Continuous work needs a long-running process: a background worker service, or a hosted service inside an API that never sleeps. Serverless functions fit short work started by a request or a schedule. A free web service that sleeps when idle would also stop processing the queue.

## Key points
- Continuous work needs a long-running process
- Functions are for short tasks
- Sleeping services stop background work

## Why it matters
Shows you choose a host by how the code runs, not by its name.
