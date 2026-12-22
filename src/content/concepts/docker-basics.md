---
summary: A Docker image packages your app with everything it needs to run, and a container is a running instance of it. A multi-stage Dockerfile keeps the image small, and it is how you run .NET on hosts that have no built-in .NET support.
prerequisites: aspnet-hosting
related: deploy-fullstack, ci-cd-basics
---

# Lesson

### Image, container, registry

- An **image** is a read-only package: your published app, the runtime and system libraries.
- A **container** is a running process started from an image. You can start many from the same one.
- A **registry** (Docker Hub, GitHub Container Registry) stores images.

It solves "works on my machine": what you tested is what runs.

### Containers vs virtual machines

A virtual machine includes a whole operating system with its own kernel. A container shares the host's kernel and isolates only the process, so it starts in seconds or less and is much smaller. The isolation is also weaker than a virtual machine's.

### A multi-stage Dockerfile for ASP.NET Core

```dockerfile
# Stage 1: build with the full SDK
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Shop.Api.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app

# Stage 2: only the runtime and the published files
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "Shop.Api.dll"]
```

- **Two stages**: the SDK is needed to build but not to run. Leaving it out makes the image smaller and gives an attacker less to use.
- **Copy the project file first**: Docker caches each step as a layer. If only your code changed, the slow `restore` layer is reused.
- `USER`: run as a non-root user.
- Add a `.dockerignore` with `bin/`, `obj/`, `.git` and local settings files, so they never enter the image.

### Listening on the right port

Inside a container, `localhost` means the container itself. An app bound to `localhost` cannot be reached from outside, so it must listen on `0.0.0.0`. Render and Railway also tell you *which* port through a `PORT` variable:

```csharp
var port = Environment.GetEnvironmentVariable("PORT");
if (port is not null) builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
```

### Where you need it

Render has no native .NET runtime, so a .NET API is deployed there with a Dockerfile. Railway uses a `Dockerfile` in the root if it finds one, and can otherwise build a .NET project by itself. A React app on Vercel needs no Docker. The same image also runs on AWS or Azure container services, so you are not locked in.

### Containers are disposable

Files written inside a container disappear when it is replaced, which happens on every deploy. Keep data in a database, and uploads in object storage or on an attached disk.

# Common mistakes

- Copying secrets into the image. Anyone with the image can read them, even if a later step deletes the file.
- Shipping the SDK image to production.
- Binding to `localhost` inside the container.
- Saving uploads or a SQLite file in the container and losing them on the next deploy.
- Using the `latest` tag, so the same Dockerfile builds something different next month.

# In practice

Build and run the image locally before you push: `docker build -t shop-api .`, then `docker run -p 8080:8080 -e PORT=8080 shop-api`. If it fails there, you find out in seconds instead of waiting for a cloud build.

# Question: dock-image-container
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What is the difference between a Docker image and a container, and how is a container different from a virtual machine?

## Answer
An image is a read-only package holding the app, its runtime and its libraries. A container is a running instance of an image, similar to how an object is an instance of a class, and I can start several from one image. A virtual machine runs a complete operating system with its own kernel on virtual hardware. A container shares the host's kernel and isolates only the process, so it is smaller and starts much faster, but the isolation is weaker. The main benefit is consistency: the image I tested is exactly what runs in production.

## Key points
- Image: read-only package; container: running instance
- Containers share the host kernel; VMs have their own
- Lighter and faster, with weaker isolation
- The same image runs everywhere

## Why it matters
The standard first Docker question.

# Question: dock-multistage
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Why does this Dockerfile use two `FROM` lines, and why does it copy the `.csproj` before the rest of the code?

```dockerfile
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Shop.Api.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
ENTRYPOINT ["dotnet", "Shop.Api.dll"]
```

## Answer
It is a multi-stage build. The first stage uses the large SDK image to compile and publish. The second starts from the smaller ASP.NET runtime image and copies only the published output, so the compiler and source code are not in the final image. That makes it smaller, faster to pull and safer. The project file is copied first because of layer caching: Docker reuses a step if its inputs have not changed. Packages change rarely, so most builds reuse the `restore` layer and only rebuild the code. If everything were copied at once, any code change would trigger a full restore.

## Key points
- The SDK builds, the smaller runtime image runs
- Only published output reaches the final image
- Each step is a cached layer
- Copying the project file first keeps restore cached

## Why it matters
Reading a Dockerfile line by line quickly shows who understands it and who copied it.

# Question: dock-port
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Your API container starts on Render and the log says `Now listening on: http://localhost:5000`, but the deploy fails because no open port was detected. What is wrong?

## Choices
- [ ] Render does not support .NET applications :: It does, through Docker.
- [x] The app listens only inside the container; it must bind to `0.0.0.0` on the port given by `PORT` :: Right. The platform's proxy connects from outside the container.
- [ ] The container needs a TLS certificate :: The platform handles HTTPS at its edge and forwards plain HTTP to your app.

## Answer
In a container, `localhost` accepts connections only from inside that container. The platform's proxy is outside, so it cannot connect. Bind to `0.0.0.0`, and read the port from the `PORT` environment variable, which is 10000 by default on Render.

## Key points
- localhost means the container itself
- Bind to 0.0.0.0
- Read the port from PORT

## Why it matters
Probably the most common reason a first container deployment fails.
