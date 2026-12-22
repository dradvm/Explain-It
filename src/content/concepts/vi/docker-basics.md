---
summary: Docker image đóng gói ứng dụng cùng mọi thứ nó cần để chạy, còn container là một bản đang chạy của image đó. Dockerfile nhiều giai đoạn giữ image nhỏ gọn, và là cách chạy .NET trên các nền tảng không hỗ trợ .NET sẵn.
---

# Lesson

### Image, container, registry

- **Image** là một gói chỉ đọc: ứng dụng đã publish, runtime và các thư viện hệ thống.
- **Container** là một tiến trình đang chạy, khởi động từ image. Bạn có thể chạy nhiều container từ cùng một image.
- **Registry** (Docker Hub, GitHub Container Registry) là nơi lưu image.

Nó giải quyết chuyện "máy em chạy được mà": thứ bạn test chính là thứ sẽ chạy.

### Container và máy ảo

Máy ảo chứa cả một hệ điều hành với kernel riêng. Container dùng chung kernel của máy chủ và chỉ cô lập tiến trình, nên khởi động trong vài giây hoặc nhanh hơn và nhỏ hơn nhiều. Đổi lại, mức cô lập yếu hơn máy ảo.

### Dockerfile nhiều giai đoạn cho ASP.NET Core

```dockerfile
# Giai đoạn 1: build bằng SDK đầy đủ
FROM mcr.microsoft.com/dotnet/sdk:10.0 AS build
WORKDIR /src
COPY Shop.Api.csproj .
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app

# Giai đoạn 2: chỉ có runtime và các file đã publish
FROM mcr.microsoft.com/dotnet/aspnet:10.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "Shop.Api.dll"]
```

- **Hai giai đoạn**: SDK cần để build chứ không cần để chạy. Bỏ nó ra giúp image nhỏ hơn và kẻ tấn công có ít công cụ hơn.
- **Copy file project trước**: Docker cache mỗi bước thành một layer. Nếu chỉ có code thay đổi, layer `restore` chậm chạp được dùng lại.
- `USER`: chạy bằng user không phải root.
- Thêm file `.dockerignore` gồm `bin/`, `obj/`, `.git` và các file cấu hình local, để chúng không bao giờ lọt vào image.

### Lắng nghe đúng cổng

Bên trong container, `localhost` là chính container đó. Ứng dụng gắn vào `localhost` thì bên ngoài không truy cập được, nên nó phải lắng nghe trên `0.0.0.0`. Render và Railway còn cho biết cổng *nào* qua biến `PORT`:

```csharp
var port = Environment.GetEnvironmentVariable("PORT");
if (port is not null) builder.WebHost.UseUrls($"http://0.0.0.0:{port}");
```

### Khi nào bạn cần nó

Render không có sẵn runtime .NET, nên API .NET được deploy lên đó bằng Dockerfile. Railway sẽ dùng `Dockerfile` ở thư mục gốc nếu có, còn không thì có thể tự build project .NET. Ứng dụng React trên Vercel không cần Docker. Cùng image đó cũng chạy được trên dịch vụ container của AWS hoặc Azure, nên bạn không bị trói vào một nơi.

### Container dùng xong là bỏ

File ghi bên trong container sẽ mất khi container bị thay thế, tức là ở mỗi lần deploy. Hãy lưu dữ liệu trong database, và file upload trong object storage hoặc trên ổ đĩa gắn ngoài.

# Common mistakes

- Copy secret vào image. Ai có image đều đọc được, kể cả khi một bước sau đã xoá file đó.
- Đưa image SDK lên production.
- Gắn vào `localhost` bên trong container.
- Lưu file upload hoặc file SQLite trong container rồi mất sạch ở lần deploy sau.
- Dùng tag `latest`, khiến cùng một Dockerfile tháng sau lại build ra thứ khác.

# In practice

Hãy build và chạy image ở local trước khi push: `docker build -t shop-api .`, rồi `docker run -p 8080:8080 -e PORT=8080 shop-api`. Nếu lỗi ở đó, bạn biết ngay trong vài giây thay vì phải chờ build trên cloud.

# Question: dock-image-container
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
Docker image và container khác nhau thế nào, và container khác máy ảo ở điểm nào?

## Answer
Image là một gói chỉ đọc chứa ứng dụng, runtime và thư viện của nó. Container là một bản đang chạy của image, tương tự như object là một instance của class, và tôi có thể chạy nhiều container từ một image. Máy ảo chạy cả một hệ điều hành với kernel riêng trên phần cứng ảo. Container dùng chung kernel của máy chủ và chỉ cô lập tiến trình, nên nhỏ hơn và khởi động nhanh hơn nhiều, nhưng mức cô lập yếu hơn. Lợi ích chính là tính nhất quán: image tôi đã test chính là thứ chạy ở production.

## Key points
- Image: gói chỉ đọc; container: bản đang chạy
- Container dùng chung kernel máy chủ; máy ảo có kernel riêng
- Nhẹ và nhanh hơn, cô lập yếu hơn
- Cùng một image chạy ở mọi nơi

## Why it matters
Câu hỏi Docker đầu tiên kinh điển.

# Question: dock-multistage
intent: CodeAnalysis
format: OpenEnded
difficulty: 2

## Prompt
Vì sao Dockerfile này có hai dòng `FROM`, và vì sao nó copy file `.csproj` trước phần code còn lại?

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
Đây là multi-stage build. Giai đoạn đầu dùng image SDK lớn để biên dịch và publish. Giai đoạn hai bắt đầu từ image runtime ASP.NET nhỏ hơn và chỉ copy kết quả đã publish, nên trình biên dịch và mã nguồn không có trong image cuối. Nhờ vậy image nhỏ hơn, tải nhanh hơn và an toàn hơn. File project được copy trước vì cơ chế cache theo layer: Docker dùng lại một bước nếu đầu vào của nó không đổi. Package hiếm khi thay đổi, nên đa số lần build dùng lại layer `restore` và chỉ build lại code. Nếu copy tất cả một lần, mọi thay đổi code đều khiến phải restore lại toàn bộ.

## Key points
- SDK để build, image runtime nhỏ hơn để chạy
- Chỉ kết quả publish vào image cuối
- Mỗi bước là một layer được cache
- Copy file project trước giúp giữ cache của restore

## Why it matters
Đọc Dockerfile từng dòng nhanh chóng cho thấy ai hiểu nó và ai chỉ copy.

# Question: dock-port
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
Container API của bạn khởi động trên Render và log ghi `Now listening on: http://localhost:5000`, nhưng deploy thất bại vì không phát hiện cổng nào mở. Sai ở đâu?

## Choices
- [ ] Render không hỗ trợ ứng dụng .NET :: Có hỗ trợ, thông qua Docker.
- [x] Ứng dụng chỉ lắng nghe bên trong container; nó phải gắn vào `0.0.0.0` ở cổng do `PORT` chỉ định :: Đúng. Proxy của nền tảng kết nối từ bên ngoài container.
- [ ] Container cần có chứng chỉ TLS :: Nền tảng xử lý HTTPS ở biên và chuyển HTTP thường vào ứng dụng.

## Answer
Trong container, `localhost` chỉ nhận kết nối từ chính container đó. Proxy của nền tảng ở bên ngoài nên không kết nối được. Hãy gắn vào `0.0.0.0` và đọc cổng từ biến môi trường `PORT`, trên Render mặc định là 10000.

## Key points
- localhost là chính container
- Gắn vào 0.0.0.0
- Đọc cổng từ PORT

## Why it matters
Có lẽ là lý do phổ biến nhất khiến lần deploy container đầu tiên thất bại.
