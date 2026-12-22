---
summary: With normal HTTP the server can only answer, not start the conversation. Polling, server-sent events and WebSockets solve this in different ways, and SignalR gives ASP.NET Core a simple model for WebSockets with reconnection and groups.
prerequisites: http-request-lifecycle, service-lifetimes
related: background-services, use-effect, caching, deploy-fullstack
---

# Lesson

### The problem

With HTTP the client asks and the server answers. But in a chat, an order status or a live score, the **server** knows first that something changed.

### Four ways

| Way | How it works | Good for |
|---|---|---|
| Polling | Ask again every few seconds | Simple, small delays are fine |
| Long polling | The server holds the request until there is news | An older fallback |
| Server-sent events (SSE) | One long response, server to client only | Notifications, progress, streamed text |
| WebSocket | A lasting connection in both directions | Chat, games, editing together |

A **WebSocket** starts as an HTTP request that asks to "upgrade". After that the connection stays open, and both sides can send messages at any time.

Do not choose WebSockets automatically. If a status changes once an hour, asking every 30 seconds is easier to build, scale and debug.

### SignalR

**SignalR** is part of ASP.NET Core. It uses WebSockets when possible, falls back to SSE or long polling otherwise, and lets each side call methods on the other. The server side is a **hub**:

```csharp
[Authorize]
public class OrderHub(IOrderAccess access) : Hub
{
    public async Task WatchOrder(int orderId)
    {
        if (!await access.CanViewAsync(Context.UserIdentifier, orderId))
            throw new HubException("Not allowed.");
        await Groups.AddToGroupAsync(Context.ConnectionId, $"order-{orderId}");
    }
}

builder.Services.AddSignalR();
app.MapHub<OrderHub>("/hubs/orders");
```

Other code sends messages through `IHubContext`:

```csharp
public class OrderNotifier(IHubContext<OrderHub> hub)
{
    public Task StatusChanged(int orderId, string status) =>
        hub.Clients.Group($"order-{orderId}").SendAsync("StatusChanged", orderId, status);
}
```

You can send to everyone (`Clients.All`), one user (`Clients.User`), one group or only the caller. A **group** is a named set of connections.

### The React side

```tsx
useEffect(() => {
  const connection = new HubConnectionBuilder()
    .withUrl(`${API_URL}/hubs/orders`)
    .withAutomaticReconnect()
    .build();

  const watch = () => connection.invoke('WatchOrder', orderId);
  connection.on('StatusChanged', (id, status) => { if (id === orderId) setStatus(status); });
  connection.onreconnected(async () => { await watch(); await reloadOrder(); });
  connection.start().then(watch).catch(console.error);

  return () => { connection.stop(); };
}, [orderId]);
```

The cleanup is important: without it, each visit to the page leaves a connection open.

### What people forget

- **Reconnecting**: a new connection has a new id and is in no group, and messages sent in the meantime are lost. Join again and load the current state through the normal API.
- **The database is the truth**: a message says "something changed". Save first, then notify.
- **Hubs are temporary**: a new hub object is created for each call, so do not keep data in its fields.
- **Security**: a hub is an endpoint like any other. Check who may join which group.

### Several servers

Each server knows only its own connections. If a user is connected to server A and the change happens on server B, the message does not arrive. A **backplane**, usually Redis, passes messages between servers. Unless clients use only WebSockets and skip the negotiation step, you also need sticky sessions, so that one client's requests reach the same server.

For hosting, use a service that runs all the time, such as Render or Railway. A free service that sleeps will drop its connections, and short-lived functions are not a place for a hub.

# Common mistakes

- Using WebSockets where polling every 30 seconds is enough.
- Sending private data to `Clients.All`.
- Not joining groups again after a reconnect.
- Keeping state in a hub's fields.
- Testing with one server only and being surprised with two.

# In practice

A good first use is a notification or a live order status: small, useful, and still correct if a message is lost, because the page can always load the data again.

# Question: sig-choose
intent: Comparison
format: OpenEnded
difficulty: 2

## Prompt
How can a server send updates to a browser? Compare the options and say when you would choose each.

## Answer
With normal HTTP only the client starts. The simplest option is polling, where the client asks every few seconds. It is easy and works everywhere, but wastes requests and is late by up to one interval, so I use it when updates are rare or a delay is fine. Server-sent events keep one HTTP response open, and the server writes messages to it. They go in one direction only and suit notifications or progress. A WebSocket is a lasting connection where both sides can send at any time, which fits chat, games and editing together. It costs more: open connections to manage, reconnection, and a backplane for several servers. In ASP.NET Core I would use SignalR, which handles the transport, the reconnection and groups. I start with the simplest option that meets the need.

## Key points
- HTTP: the client starts
- Polling: simple, delayed, extra requests
- SSE: server to client only
- WebSocket: both directions, more to operate
- Choose by need; SignalR in ASP.NET Core

## Why it matters
Shows you can weigh a simple solution against an impressive one.

# Question: sig-two-servers
intent: Debugging
format: SingleChoice
difficulty: 2

## Prompt
A SignalR notification feature works well. After the API is scaled from one instance to two, about half of the users stop receiving notifications. Why?

## Choices
- [ ] WebSockets allow only one server per domain :: Several servers behind one domain is normal.
- [x] Each instance knows only the clients connected to it, so messages sent on one do not reach the other :: Right. A Redis backplane shares the messages between instances.
- [ ] The browser blocks the second connection because of CORS :: Users still have one connection each, and CORS does not depend on the number of instances.

## Answer
The change happens on one instance, and it sends the message to its own connections. Users connected to the other instance get nothing. With `AddStackExchangeRedis` each instance publishes messages through Redis, and all of them deliver to their own clients. The same kind of problem appears with an in-memory cache.

## Key points
- Connections belong to one instance
- A backplane shares messages between instances
- Anything in memory is a problem with several instances

## Why it matters
Tests whether you think beyond one server.

# Question: sig-reconnect
intent: Scenario
format: OpenEnded
difficulty: 2

## Prompt
A user follows an order on their phone and loses the network for a minute. Afterwards the connection returns, but the page shows an old status and gets no more updates. What is missing?

## Answer
Two things. First, messages sent while the phone was offline are gone, because by default SignalR does not store them for later. Second, the new connection has a new connection id and does not belong to the group for this order, so new messages do not reach it either. In `onreconnected` I would call `WatchOrder` again to join the group, and then load the current order through the normal API. Joining first and loading second avoids a gap between the two. `withAutomaticReconnect` also gives up after a few attempts, about 40 seconds by default, so for longer interruptions I handle `onclose`, or give it a longer list of delays. The general rule is that the database holds the truth, and a message only tells the client that something changed.

## Key points
- Missed messages are not sent again
- Group membership is lost with the old connection
- Rejoin first, then load the current state
- Automatic reconnect has a limit
- The database is the source of truth

## Why it matters
Real-time features are easy in a demo, and this is where they fail in real life.
