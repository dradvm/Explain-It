---
summary: C# compiles to Intermediate Language, not machine code. At runtime the CLR's JIT compiler turns IL into native code, and the CLR manages memory, types and exceptions. That is what "managed code" means.
related: garbage-collection, value-vs-reference
---

# Lesson

"What happens when you run a C# program?" is a classic .NET fresher question. The answer has two compilation steps.

### 1. Build: C# to IL

The C# compiler (Roslyn) does **not** produce machine code. It produces **IL** (Intermediate Language, also called MSIL or CIL) plus **metadata** describing every type and method, packaged in an assembly (a `.dll` or `.exe`).

IL is CPU-independent, and any .NET language (C#, F#, VB) compiles to it, which is why they can use each other's libraries.

### 2. Run: IL to native code

The **CLR** (Common Language Runtime) loads the assembly. The first time a method is called, the **JIT** (just-in-time) compiler translates its IL into native machine code for the current CPU, then caches it for the rest of the run. Modern .NET also re-JITs hot methods with more optimisation (tiered compilation).

```text
  C# source ──compiler──▶ IL + metadata (.dll) ──JIT at runtime──▶ native code
```

### What the CLR does besides JIT

- **Memory management:** allocates objects and frees them with the **garbage collector**.
- **Type safety:** checks casts and array bounds, so you get an exception instead of corrupting memory.
- **Exception handling** across the call stack.
- Threading, security checks and loading assemblies.

Code that runs under the CLR's control is **managed code**. Code that runs directly on the OS outside it, such as a C++ DLL, is **unmanaged code**; calling it needs interop, and you must free its resources yourself.

### Related terms

- **.NET (Core/5+)** is the cross-platform runtime and libraries; **.NET Framework** is the older Windows-only version.
- **BCL** (base class library) is the standard library: `System.String`, `List<T>`, `HttpClient`.
- **AOT** (ahead-of-time) compilation, such as Native AOT, compiles to native code at build time for faster start-up, at the cost of some flexibility.

# Common mistakes

- Saying C# compiles directly to machine code.
- Confusing the CLR (the runtime) with the C# compiler.
- Thinking "managed" means slow interpreted code: JIT output is real native code.

# In practice

You rarely think about IL day to day, but it explains why the first request to a freshly started web app is slower (the JIT warming up), why .NET languages interoperate, and why tools can inspect or decompile assemblies.

# Question: clr-explain
intent: Conceptual
format: OpenEnded
difficulty: 1

## Prompt
What happens between writing C# code and it running on the CPU? Explain IL, the CLR and the JIT.

## Answer
The C# compiler compiles source code into Intermediate Language, a CPU-independent instruction set, plus metadata about the types, stored in an assembly such as a `.dll`. When the program runs, the Common Language Runtime loads that assembly, and the just-in-time compiler translates each method's IL into native machine code the first time the method is called, caching it for later calls. The CLR also manages memory through the garbage collector, enforces type safety and handles exceptions. Code running under the CLR like this is called managed code.

## Key points
- C# compiles to IL, not machine code
- The CLR loads and runs assemblies
- JIT compiles IL to native code on first call
- The CLR also manages memory and type safety

## Why it matters
The standard opener in .NET interviews to check you know your platform.

# Question: clr-managed
intent: Comparison
format: SingleChoice
difficulty: 2
parent: clr-explain

## Prompt
What is the key difference between managed and unmanaged code?

## Choices
- [ ] Managed code is interpreted line by line; unmanaged code is compiled :: Managed code is JIT-compiled to native code.
- [x] Managed code runs under the CLR, which handles memory and type safety; unmanaged code runs outside it and manages its own memory :: Right. That is also why unmanaged resources need explicit cleanup.
- [ ] Unmanaged code cannot be called from C# :: It can, through interop such as P/Invoke.

## Answer
Managed code executes under the control of the CLR, which allocates and garbage-collects memory and enforces type safety. Unmanaged code, such as native C or C++ libraries, runs directly on the operating system and must manage its own memory; C# can still call it through interop.

## Key points
- Managed code runs under the CLR
- Unmanaged code manages its own memory

## Why it matters
A frequent follow-up that leads into garbage collection and `IDisposable`.
