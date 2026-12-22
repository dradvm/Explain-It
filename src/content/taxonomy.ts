import type { Domain, Stage, Tier } from './types';

// Domain → Topic → Concept, never deeper (PLAN.md §4.1). Concepts without written content show as "soon" on the map.

export const tierLabel: Record<Tier, string> = {
  A: 'Core fundamentals',
  B: 'Software design',
  C: 'Stack-specific',
  D: 'Supporting',
};

export const domains: Domain[] = [
  {
    slug: 'fundamentals',
    title: 'Programming Fundamentals',
    vi: 'Nền tảng lập trình',
    short: 'Fundamentals',
    shortVi: 'Nền tảng',
    tier: 'A',
    topics: [
      {
        slug: 'types-memory',
        title: 'Types and memory',
        vi: 'Kiểu dữ liệu và bộ nhớ',
        concepts: [
          { slug: 'value-vs-reference', title: 'Value types vs reference types', vi: 'Kiểu giá trị và kiểu tham chiếu' },
          { slug: 'shallow-vs-deep-copy', title: 'Shallow vs deep copy', vi: 'Sao chép nông và sao chép sâu' },
          { slug: 'strings-immutability', title: 'Strings, immutability and StringBuilder', vi: 'Chuỗi, tính bất biến và StringBuilder' },
        ],
      },
      {
        slug: 'functions',
        title: 'Functions and control flow',
        vi: 'Hàm và luồng điều khiển',
        concepts: [
          { slug: 'pure-functions', title: 'Pure functions and side effects', vi: 'Hàm thuần và tác dụng phụ' },
          { slug: 'recursion', title: 'Recursion', vi: 'Đệ quy' },
        ],
      },
      {
        slug: 'errors',
        title: 'Errors and exceptions',
        vi: 'Lỗi và exception',
        concepts: [{ slug: 'exceptions', title: 'Exceptions: when to throw, when to catch', vi: 'Exception: khi nào throw, khi nào catch' }],
      },
      {
        slug: 'async-concurrency',
        title: 'Async and concurrency',
        vi: 'Bất đồng bộ và đồng thời',
        concepts: [
          { slug: 'processes-threads', title: 'Processes, threads and deadlocks', vi: 'Process, thread và deadlock' },
          { slug: 'async-await', title: 'async/await and what "asynchronous" means', vi: 'async/await và "bất đồng bộ" nghĩa là gì' },
          { slug: 'race-conditions', title: 'Race conditions', vi: 'Race condition' },
        ],
      },
      {
        slug: 'debugging',
        title: 'Debugging',
        vi: 'Gỡ lỗi',
        concepts: [{ slug: 'stack-traces', title: 'Reading a stack trace', vi: 'Đọc stack trace' }],
      },
    ],
  },
  {
    slug: 'oop',
    title: 'OOP and Design Principles',
    vi: 'OOP và nguyên tắc thiết kế',
    short: 'OOP',
    shortVi: 'OOP',
    tier: 'A',
    topics: [
      {
        slug: 'classes-objects',
        title: 'Classes and objects',
        vi: 'Lớp và đối tượng',
        concepts: [
          { slug: 'four-pillars', title: 'The four pillars of OOP', vi: 'Bốn tính chất của OOP' },
          { slug: 'encapsulation-invariants', title: 'Encapsulation and invariants', vi: 'Đóng gói và bất biến' },
          { slug: 'static-members', title: 'Static vs instance members', vi: 'Thành viên static và instance' },
        ],
      },
      {
        slug: 'polymorphism',
        title: 'Polymorphism',
        vi: 'Đa hình',
        concepts: [{ slug: 'overriding-vs-overloading', title: 'Overriding vs overloading', vi: 'Overriding và overloading' }],
      },
      {
        slug: 'abstraction',
        title: 'Abstraction',
        vi: 'Trừu tượng hoá',
        concepts: [
          { slug: 'interface-vs-abstract-class', title: 'Interfaces vs abstract classes', vi: 'Interface và abstract class' },
          { slug: 'composition-vs-inheritance', title: 'Composition vs inheritance', vi: 'Composition và kế thừa' },
        ],
      },
      {
        slug: 'solid',
        title: 'SOLID, beginner level',
        vi: 'SOLID',
        concepts: [
          { slug: 'single-responsibility', title: 'Single responsibility', vi: 'Đơn trách nhiệm (SRP)' },
          { slug: 'dependency-inversion', title: 'Dependency inversion', vi: 'Đảo ngược phụ thuộc (DIP)' },
        ],
      },
    ],
  },
  {
    slug: 'dsa',
    title: 'Data Structures and Algorithms',
    vi: 'Cấu trúc dữ liệu và giải thuật',
    short: 'DSA',
    shortVi: 'DSA',
    tier: 'A',
    topics: [
      {
        slug: 'complexity',
        title: 'Complexity',
        vi: 'Độ phức tạp',
        concepts: [{ slug: 'big-o', title: 'Big-O notation', vi: 'Ký hiệu Big-O' }],
      },
      {
        slug: 'structures',
        title: 'Core structures',
        vi: 'Cấu trúc dữ liệu',
        concepts: [
          { slug: 'hash-maps', title: 'How a hash map works', vi: 'Hash map hoạt động thế nào' },
          { slug: 'array-vs-linked-list', title: 'Arrays vs linked lists', vi: 'Mảng và danh sách liên kết' },
          { slug: 'stacks-queues', title: 'Stacks and queues', vi: 'Stack và queue' },
        ],
      },
      {
        slug: 'trees',
        title: 'Trees',
        vi: 'Cây',
        concepts: [{ slug: 'binary-trees', title: 'Binary trees and binary search trees', vi: 'Cây nhị phân và cây nhị phân tìm kiếm' }],
      },
      {
        slug: 'searching-sorting',
        title: 'Searching and sorting',
        vi: 'Tìm kiếm và sắp xếp',
        concepts: [
          { slug: 'binary-search', title: 'Binary search', vi: 'Tìm kiếm nhị phân' },
          { slug: 'sorting-basics', title: 'Sorting basics', vi: 'Cơ bản về sắp xếp' },
        ],
      },
      {
        slug: 'problem-solving',
        title: 'Problem solving',
        vi: 'Giải quyết vấn đề',
        concepts: [{ slug: 'approach-a-problem', title: 'Approaching a coding problem', vi: 'Cách tiếp cận một bài coding' }],
      },
      {
        slug: 'techniques',
        title: 'Common techniques',
        vi: 'Kỹ thuật thường gặp',
        concepts: [
          { slug: 'two-pointers', title: 'Two pointers and sliding window', vi: 'Hai con trỏ và sliding window' },
          { slug: 'graph-traversal', title: 'Graphs: BFS and DFS', vi: 'Đồ thị: BFS và DFS' },
          { slug: 'dynamic-programming', title: 'Introduction to dynamic programming', vi: 'Nhập môn quy hoạch động' },
        ],
      },
    ],
  },
  {
    slug: 'csharp',
    title: 'C# and .NET',
    vi: 'C# và .NET',
    short: 'C#',
    shortVi: 'C#',
    tier: 'C',
    topics: [
      {
        slug: 'linq',
        title: 'LINQ',
        vi: 'LINQ',
        concepts: [{ slug: 'linq-deferred-execution', title: 'Deferred execution', vi: 'Thực thi trì hoãn (deferred execution)' }],
      },
      {
        slug: 'runtime',
        title: 'Runtime',
        vi: 'Runtime',
        concepts: [
          { slug: 'clr-il-jit', title: 'How .NET runs your code: CLR, IL and JIT', vi: '.NET chạy code thế nào: CLR, IL và JIT' },
          { slug: 'garbage-collection', title: 'Garbage collection basics', vi: 'Cơ bản về garbage collection' },
          { slug: 'idisposable', title: 'IDisposable and using', vi: 'IDisposable và using' },
        ],
      },
      {
        slug: 'language',
        title: 'Language features',
        vi: 'Ngôn ngữ C#',
        concepts: [
          { slug: 'generics', title: 'Generics', vi: 'Generics' },
          { slug: 'csharp-collections', title: 'Choosing a collection', vi: 'Chọn collection phù hợp' },
          { slug: 'delegates-lambdas', title: 'Delegates, lambdas and events', vi: 'Delegate, lambda và event' },
          { slug: 'equality', title: '== vs Equals', vi: '== và Equals' },
          { slug: 'nullable-references', title: 'Nullable reference types', vi: 'Nullable reference types' },
          { slug: 'records-pattern-matching', title: 'Records and pattern matching', vi: 'Record và pattern matching' },
        ],
      },
    ],
  },
  {
    slug: 'design',
    title: 'Software Design and Architecture',
    vi: 'Thiết kế phần mềm',
    short: 'Design',
    shortVi: 'Thiết kế',
    tier: 'B',
    topics: [
      {
        slug: 'structure',
        title: 'Structure',
        vi: 'Cấu trúc mã nguồn',
        concepts: [
          { slug: 'coupling-cohesion', title: 'Coupling and cohesion', vi: 'Coupling và cohesion' },
          { slug: 'separation-of-concerns', title: 'Separation of concerns', vi: 'Tách biệt mối quan tâm' },
          { slug: 'layered-architecture', title: 'Layered architecture', vi: 'Kiến trúc phân lớp' },
        ],
      },
      {
        slug: 'dependencies',
        title: 'Managing dependencies',
        vi: 'Quản lý phụ thuộc',
        concepts: [{ slug: 'dependency-injection', title: 'Dependency injection', vi: 'Dependency injection' }],
      },
      {
        slug: 'interfaces-data',
        title: 'APIs and data',
        vi: 'API và dữ liệu',
        concepts: [
          { slug: 'api-design', title: 'Designing an API endpoint', vi: 'Thiết kế một API endpoint' },
          { slug: 'data-modeling', title: 'Modeling data', vi: 'Mô hình hoá dữ liệu' },
        ],
      },
      {
        slug: 'patterns',
        title: 'Patterns',
        vi: 'Mẫu thiết kế',
        concepts: [{ slug: 'design-patterns', title: 'Common design patterns', vi: 'Các design pattern phổ biến' }],
      },
      {
        slug: 'tradeoffs',
        title: 'Trade-offs',
        vi: 'Đánh đổi',
        concepts: [{ slug: 'unknown-problems', title: 'Approaching an unfamiliar design problem', vi: 'Tiếp cận bài toán thiết kế chưa quen' }],
      },
    ],
  },
  {
    slug: 'web',
    title: 'Web, HTTP and REST',
    vi: 'Web và HTTP',
    short: 'Web',
    shortVi: 'Web',
    tier: 'D',
    topics: [
      {
        slug: 'http',
        title: 'HTTP',
        vi: 'HTTP',
        concepts: [
          { slug: 'http-request-lifecycle', title: 'What happens when you open a URL', vi: 'Điều gì xảy ra khi bạn mở một URL' },
          { slug: 'http-status-codes', title: 'HTTP status codes', vi: 'Mã trạng thái HTTP' },
          { slug: 'cors', title: 'CORS', vi: 'CORS' },
        ],
      },
      {
        slug: 'rest-auth',
        title: 'REST and auth',
        vi: 'REST và xác thực',
        concepts: [
          { slug: 'rest-principles', title: 'REST principles', vi: 'Nguyên tắc REST' },
          { slug: 'cookies-vs-tokens', title: 'Cookies, sessions and tokens', vi: 'Cookie, session và token' },
        ],
      },
    ],
  },
  {
    slug: 'sql',
    title: 'Databases and SQL',
    vi: 'SQL và cơ sở dữ liệu',
    short: 'SQL',
    shortVi: 'SQL',
    tier: 'D',
    topics: [
      {
        slug: 'querying',
        title: 'Querying',
        vi: 'Truy vấn',
        concepts: [
          { slug: 'sql-joins', title: 'Joins', vi: 'Join' },
          { slug: 'group-by-having', title: 'GROUP BY, WHERE and HAVING', vi: 'GROUP BY, WHERE và HAVING' },
          { slug: 'subqueries-window-functions', title: 'Subqueries, CTEs and window functions', vi: 'Subquery, CTE và window function' },
        ],
      },
      {
        slug: 'performance-integrity',
        title: 'Performance and integrity',
        vi: 'Hiệu năng và toàn vẹn dữ liệu',
        concepts: [
          { slug: 'indexes', title: 'Indexes', vi: 'Index' },
          { slug: 'transactions', title: 'Transactions', vi: 'Transaction' },
          { slug: 'normalization', title: 'Normalization', vi: 'Chuẩn hoá dữ liệu' },
        ],
      },
      {
        slug: 'choosing-database',
        title: 'Choosing a database',
        vi: 'Chọn database',
        concepts: [
          { slug: 'sql-vs-nosql', title: 'SQL vs NoSQL', vi: 'SQL và NoSQL' },
        ],
      },
      {
        slug: 'sql-security',
        title: 'Security',
        vi: 'Bảo mật',
        concepts: [{ slug: 'sql-injection', title: 'SQL injection', vi: 'SQL injection' }],
      },
    ],
  },
  {
    slug: 'aspnet',
    title: 'ASP.NET Core',
    vi: 'ASP.NET Core',
    short: 'ASP.NET',
    shortVi: 'ASP.NET',
    tier: 'C',
    topics: [
      {
        slug: 'hosting',
        title: 'Hosting and the request pipeline',
        vi: 'Hosting và pipeline xử lý request',
        concepts: [
          { slug: 'aspnet-hosting', title: 'Program.cs, hosting and Kestrel', vi: 'Program.cs, hosting và Kestrel' },
          { slug: 'middleware-pipeline', title: 'The middleware pipeline', vi: 'Pipeline middleware' },
          { slug: 'routing', title: 'Routing and endpoints', vi: 'Routing và endpoint' },
          { slug: 'error-handling', title: 'Global error handling and ProblemDetails', vi: 'Xử lý lỗi tập trung và ProblemDetails' },
        ],
      },
      {
        slug: 'apis',
        title: 'Building APIs',
        vi: 'Xây dựng API',
        concepts: [
          { slug: 'mvc-pattern', title: 'MVC, Razor Pages and Web API', vi: 'MVC, Razor Pages và Web API' },
          { slug: 'controllers-vs-minimal-apis', title: 'Controllers vs minimal APIs', vi: 'Controller và minimal API' },
          { slug: 'model-binding', title: 'Model binding: where parameters come from', vi: 'Model binding: tham số đến từ đâu' },
          { slug: 'action-results', title: 'Action results and status codes', vi: 'Action result và mã trạng thái' },
          { slug: 'model-validation', title: 'Model validation', vi: 'Kiểm tra dữ liệu đầu vào (validation)' },
          { slug: 'filters', title: 'Filters vs middleware', vi: 'Filter và middleware' },
        ],
      },
      {
        slug: 'di-container',
        title: 'Services and configuration',
        vi: 'Service và cấu hình',
        concepts: [
          { slug: 'service-lifetimes', title: 'Service lifetimes', vi: 'Vòng đời service' },
          { slug: 'configuration-options', title: 'Configuration and the options pattern', vi: 'Cấu hình và options pattern' },
          { slug: 'logging', title: 'Logging with ILogger', vi: 'Ghi log với ILogger' },
          { slug: 'httpclient-factory', title: 'Calling other APIs with IHttpClientFactory', vi: 'Gọi API khác với IHttpClientFactory' },
          { slug: 'background-services', title: 'Background services', vi: 'Background service' },
        ],
      },
      {
        slug: 'data',
        title: 'Data access with EF Core',
        vi: 'Truy cập dữ liệu với EF Core',
        concepts: [
          { slug: 'ef-core-basics', title: 'EF Core basics', vi: 'Cơ bản về EF Core' },
          { slug: 'ef-migrations-relationships', title: 'Migrations and relationships', vi: 'Migration và quan hệ giữa các bảng' },
          { slug: 'ef-query-performance', title: 'Query performance and pagination', vi: 'Hiệu năng truy vấn và phân trang' },
        ],
      },
      {
        slug: 'security',
        title: 'Security',
        vi: 'Bảo mật',
        concepts: [
          { slug: 'authn-vs-authz', title: 'Authentication vs authorization', vi: 'Xác thực và phân quyền' },
          { slug: 'jwt-authentication', title: 'Implementing JWT authentication', vi: 'Triển khai xác thực bằng JWT' },
          { slug: 'identity-passwords', title: 'ASP.NET Core Identity and storing passwords', vi: 'ASP.NET Core Identity và lưu mật khẩu' },
          { slug: 'web-security', title: 'Common web attacks: XSS, CSRF and IDOR', vi: 'Tấn công web thường gặp: XSS, CSRF và IDOR' },
        ],
      },
      {
        slug: 'realtime',
        title: 'Real-time updates',
        vi: 'Cập nhật thời gian thực',
        concepts: [{ slug: 'realtime-signalr', title: 'WebSockets and SignalR', vi: 'WebSocket và SignalR' }],
      },
      {
        slug: 'quality',
        title: 'Performance and testing',
        vi: 'Hiệu năng và kiểm thử',
        concepts: [
          { slug: 'caching', title: 'Caching', vi: 'Caching' },
          { slug: 'api-integration-tests', title: 'Integration testing an API', vi: 'Integration test cho API' },
        ],
      },
    ],
  },
  {
    slug: 'javascript',
    title: 'JavaScript, HTML and CSS',
    vi: 'JavaScript, HTML và CSS',
    short: 'JavaScript',
    shortVi: 'JavaScript',
    tier: 'C',
    topics: [
      {
        slug: 'js-language',
        title: 'The JavaScript language',
        vi: 'Ngôn ngữ JavaScript',
        concepts: [
          { slug: 'js-scope', title: 'var, let, const and hoisting', vi: 'var, let, const và hoisting' },
          { slug: 'js-closures-this', title: 'Closures and this', vi: 'Closure và this' },
          { slug: 'js-event-loop', title: 'The event loop and promises', vi: 'Event loop và promise' },
          { slug: 'js-equality-prototypes', title: 'Equality, truthiness and prototypes', vi: 'So sánh, truthy và prototype' },
        ],
      },
      {
        slug: 'html-css',
        title: 'HTML and CSS',
        vi: 'HTML và CSS',
        concepts: [
          { slug: 'semantic-html', title: 'Semantic HTML and accessibility', vi: 'Semantic HTML và accessibility' },
          { slug: 'css-layout', title: 'CSS layout: box model, flexbox and grid', vi: 'Bố cục CSS: box model, flexbox và grid' },
        ],
      },
    ],
  },
  {
    slug: 'react',
    title: 'React and Frontend',
    vi: 'React và Frontend',
    short: 'React',
    shortVi: 'React',
    tier: 'C',
    topics: [
      {
        slug: 'basics',
        title: 'React basics',
        vi: 'React cơ bản',
        concepts: [
          { slug: 'jsx-basics', title: 'JSX and conditional rendering', vi: 'JSX và render có điều kiện' },
          { slug: 'components-composition', title: 'Components, children and composition', vi: 'Component, children và composition' },
          { slug: 'event-handling', title: 'Handling events', vi: 'Xử lý sự kiện' },
          { slug: 'typescript-react', title: 'TypeScript with React', vi: 'TypeScript với React' },
        ],
      },
      {
        slug: 'rendering',
        title: 'State and rendering',
        vi: 'State và rendering',
        concepts: [
          { slug: 'props-vs-state', title: 'Props vs state', vi: 'Props và state' },
          { slug: 'state-and-rendering', title: 'State and re-rendering', vi: 'State và re-render' },
          { slug: 'lists-and-keys', title: 'Lists and keys', vi: 'Danh sách và key' },
          { slug: 'component-lifecycle', title: 'Component lifecycle', vi: 'Vòng đời component' },
        ],
      },
      {
        slug: 'hooks',
        title: 'Hooks',
        vi: 'Hooks',
        concepts: [
          { slug: 'rules-of-hooks', title: 'The rules of hooks', vi: 'Quy tắc của hooks' },
          { slug: 'use-effect', title: 'useEffect and cleanup', vi: 'useEffect và cleanup' },
          { slug: 'use-ref', title: 'useRef', vi: 'useRef' },
          { slug: 'use-reducer', title: 'useReducer', vi: 'useReducer' },
          { slug: 'use-memo-callback', title: 'useMemo, useCallback and React.memo', vi: 'useMemo, useCallback và React.memo' },
          { slug: 'custom-hooks', title: 'Custom hooks', vi: 'Custom hook' },
        ],
      },
      {
        slug: 'communication',
        title: 'Sharing state',
        vi: 'Chia sẻ state',
        concepts: [
          { slug: 'lifting-state', title: 'Lifting state up', vi: 'Đưa state lên component cha (lifting state)' },
          { slug: 'context-api', title: 'Context', vi: 'Context' },
          { slug: 'state-management', title: 'Choosing state management', vi: 'Chọn giải pháp quản lý state' },
        ],
      },
      {
        slug: 'forms',
        title: 'Forms',
        vi: 'Form',
        concepts: [{ slug: 'controlled-components', title: 'Controlled components and forms', vi: 'Controlled component và form' }],
      },
      {
        slug: 'apps',
        title: 'Building real apps',
        vi: 'Xây dựng ứng dụng thực tế',
        concepts: [
          { slug: 'data-fetching', title: 'Fetching data: loading, errors and races', vi: 'Gọi dữ liệu: loading, lỗi và race' },
          { slug: 'react-router', title: 'Client-side routing', vi: 'Routing phía client' },
          { slug: 'error-boundaries', title: 'Error boundaries', vi: 'Error boundary' },
          { slug: 'react-performance', title: 'Performance: code splitting and lazy loading', vi: 'Hiệu năng: code splitting và lazy loading' },
          { slug: 'csr-vs-ssr', title: 'Client-side vs server-side rendering', vi: 'Render phía client và phía server' },
          { slug: 'react-testing', title: 'Testing React components', vi: 'Kiểm thử component React' },
        ],
      },
    ],
  },
  {
    slug: 'practices',
    title: 'Engineering Practices',
    vi: 'Thực hành kỹ thuật',
    short: 'Practices',
    shortVi: 'Thực hành',
    tier: 'D',
    topics: [
      {
        slug: 'testing',
        title: 'Testing',
        vi: 'Kiểm thử',
        concepts: [
          { slug: 'unit-vs-integration', title: 'Unit vs integration tests', vi: 'Unit test và integration test' },
          { slug: 'unit-test-design', title: 'Good unit tests and mocking', vi: 'Unit test tốt và cách dùng mock' },
        ],
      },
      {
        slug: 'finding-bugs',
        title: 'Finding bugs',
        vi: 'Tìm bug',
        concepts: [{ slug: 'systematic-debugging', title: 'Systematic debugging', vi: 'Debug có hệ thống' }],
      },
      {
        slug: 'git',
        title: 'Git and teamwork',
        vi: 'Git và làm việc nhóm',
        concepts: [
          { slug: 'git-daily', title: 'Everyday Git: conflicts and undoing', vi: 'Git hằng ngày: conflict và hoàn tác' },
          { slug: 'merge-vs-rebase', title: 'Merge vs rebase', vi: 'Merge và rebase' },
          { slug: 'pull-requests-scrum', title: 'Pull requests, code review and Scrum', vi: 'Pull request, code review và Scrum' },
        ],
      },
      {
        slug: 'delivery',
        title: 'Deployment and CI/CD',
        vi: 'Deploy và CI/CD',
        concepts: [
          { slug: 'ci-cd-basics', title: 'What CI/CD means', vi: 'CI/CD là gì' },
          { slug: 'github-actions', title: 'Building a pipeline with GitHub Actions', vi: 'Dựng pipeline với GitHub Actions' },
          { slug: 'docker-basics', title: 'Docker images and containers', vi: 'Docker image và container' },
          { slug: 'deploy-fullstack', title: 'Deploying with Vercel, Render and Railway', vi: 'Deploy với Vercel, Render và Railway' },
          { slug: 'environments-secrets', title: 'Environments, variables and secrets', vi: 'Môi trường, biến và secret' },
          { slug: 'deploying-migrations', title: 'Database migrations during a deploy', vi: 'Migration database khi deploy' },
          { slug: 'release-rollback', title: 'Releases, health checks and rollback', vi: 'Release, health check và rollback' },
        ],
      },
      {
        slug: 'interviewing',
        title: 'In the interview',
        vi: 'Trong buổi phỏng vấn',
        concepts: [
          { slug: 'introduce-yourself', title: 'Introducing yourself and asking questions', vi: 'Giới thiệu bản thân và đặt câu hỏi' },
          { slug: 'explain-your-project', title: 'Explaining your own project', vi: 'Trình bày project của bạn' },
          { slug: 'behavioral-questions', title: 'Behavioural questions with STAR', vi: 'Câu hỏi hành vi theo STAR' },
          { slug: 'ai-coding', title: 'Coding with AI responsibly', vi: 'Dùng AI khi code có trách nhiệm' },
        ],
      },
    ],
  },
];

// Recommended learning order (PLAN.md §4.6). A suggestion, not a lock.
export const stages: Stage[] = [
  { title: 'Core programming', domains: ['fundamentals', 'oop'] },
  { title: 'Problem solving and the language', domains: ['dsa', 'csharp'], parallel: true },
  { title: 'Designing software', domains: ['design'] },
  { title: 'The web and data', domains: ['web', 'sql', 'javascript'], parallel: true },
  { title: 'Frameworks', domains: ['aspnet', 'react'], parallel: true },
  { title: 'Alongside everything', domains: ['practices'] },
];
