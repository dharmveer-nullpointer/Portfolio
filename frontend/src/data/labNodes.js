export const LAB_NODES = [
  {
    id: 'client-nodes',
    name: '0. Client Devices',
    shortRole: 'Browser, Mobile & API Clients',
    category: '00 · Clients',
    accent: '#D94E28',
    position: [0, 0, 11.4],
    cameraOffset: [3.2, 2.8, 4.8],
    summary:
      'External client applications (web browsers, mobile apps, and CLI tools) initiating HTTP/HTTPS requests and receiving JSON responses.',
    specs: [
      { label: 'Order', value: 'Stage 00 · Request Origin' },
      { label: 'Clients', value: 'Desktop Browser · Laptop · Mobile' },
      { label: 'Output', value: 'HTTP Request -> JSON Response' },
    ],
    concepts: [
      'DNS resolution and TCP/TLS handshake initiation',
      'Sending REST payloads with Authorization headers',
      'Receiving status codes and rendering UI state',
    ],
  },
  {
    id: 'network-hub',
    name: '1. Network Hub',
    shortRole: 'TCP, WebSockets & Ingress Mesh',
    category: '01 · Ingress',
    accent: '#0284C7',
    position: [0, 0, 7.6],
    cameraOffset: [2.8, 2.8, 4.6],
    summary:
      'External network entry point connecting client browsers, TLS termination, and persistent Socket.IO WebSocket channels into the backend.',
    specs: [
      { label: 'Order', value: 'Stage 01 · Client Edge' },
      { label: 'Transport', value: 'TCP / TLS / WebSocket (Socket.IO)' },
      { label: 'Module', value: 'Live Event Bus (Phase 3–5)' },
    ],
    concepts: [
      'Full-duplex WebSocket upgrades over HTTP',
      'Reverse proxy header forwarding (X-Forwarded-For)',
      'Connection lifecycle and backpressure',
    ],
  },
  {
    id: 'load-balancer',
    name: '2. Load Balancer',
    shortRole: 'Traffic Distribution & Health Checks',
    category: '02 · Distribution',
    accent: '#7C3AED',
    position: [0, 0, 3.8],
    cameraOffset: [3.2, 2.8, 4.4],
    summary:
      'Distributes incoming request bursts across backend server instances while isolating unhealthy nodes.',
    specs: [
      { label: 'Order', value: 'Stage 02 · Traffic Split' },
      { label: 'Algorithm', value: 'Round-Robin / Least Connections' },
      { label: 'Module', value: 'Module F: Load Balancer (Phase 5)' },
    ],
    concepts: [
      'Horizontal scaling across stateless API nodes',
      'Active health probing and failover routing',
      'Rate-capped burst simulation',
    ],
  },
  {
    id: 'api-gateway',
    name: '3. API Gateway',
    shortRole: 'Routing, Rate Limit & Middleware',
    category: '03 · Gateway',
    accent: '#0284C7',
    position: [0, 0, 0],
    cameraOffset: [3.4, 3.2, 4.8],
    summary:
      'Central entry point for API traffic. Handles request parsing, CORS, rate limiting, and routes payloads to Express workers or Auth.',
    specs: [
      { label: 'Order', value: 'Stage 03 · Core Routing' },
      { label: 'Pipeline', value: 'CORS -> Rate Limit -> Router' },
      { label: 'Module', value: 'Module A: HTTP Lifecycle (Phase 3)' },
    ],
    concepts: [
      'Stateless request routing and middleware chaining',
      'Token-bucket rate limiting and payload validation',
      'Centralized error-handling boundary',
    ],
  },
  {
    id: 'security-auth',
    name: '4. Auth & JWT',
    shortRole: 'JWT, bcrypt & Access Control',
    category: '04 · Security',
    accent: '#6D28D9',
    position: [4.6, 0, 0],
    cameraOffset: [2.4, 2.8, 4.6],
    summary:
      'Authentication and authorization boundary verifying salted bcrypt hashes, signing stateless JWTs, and guarding protected routes.',
    specs: [
      { label: 'Order', value: 'Stage 04 · Auth Gate' },
      { label: 'Tokens', value: 'JWT (Header.Payload.Signature)' },
      { label: 'Module', value: 'Module D: Auth & JWT (Phase 4)' },
    ],
    concepts: [
      'Password hashing vs encryption (bcrypt)',
      'Stateless JWT signature verification',
      'Route protection middleware & input sanitization',
    ],
  },
  {
    id: 'server-racks',
    name: '5. Server Racks',
    shortRole: 'Node.js Event Loop & Express',
    category: '05 · Compute',
    accent: '#0284C7',
    position: [0, 0, -4.0],
    cameraOffset: [3.6, 3.2, 4.8],
    summary:
      'Multi-rack compute cluster running non-blocking Node.js event loops, Express controllers, and asynchronous I/O worker pipelines.',
    specs: [
      { label: 'Order', value: 'Stage 05 · Application Compute' },
      { label: 'Runtime', value: 'Node.js (Single-Threaded Event Loop)' },
      { label: 'Module', value: 'Module B: Event Loop Lab (Phase 4)' },
    ],
    concepts: [
      'Call Stack vs Microtask Queue vs Callback Queue',
      'Non-blocking I/O delegation to libuv threadpool',
      'Graceful shutdown and process health checks',
    ],
  },
  {
    id: 'cache-server',
    name: '6. Redis Cache',
    shortRole: 'In-Memory Cache & TTL Layer',
    category: '06 · Cache',
    accent: '#DC2626',
    position: [-4.6, 0, -4.0],
    cameraOffset: [-2.6, 2.8, 4.6],
    summary:
      'High-speed in-memory key-value store positioned alongside compute to absorb repeated reads and cut database latency.',
    specs: [
      { label: 'Order', value: 'Stage 06 · Fast Read Layer' },
      { label: 'Strategy', value: 'Cache-Aside (TTL + LRU)' },
      { label: 'Module', value: 'Module E: Redis Caching (Phase 4)' },
    ],
    concepts: [
      'Cache Hit vs Cache Miss latency delta',
      'Cache invalidation on write operations',
      'Graceful fallback when cache is unavailable',
    ],
  },
  {
    id: 'database-cluster',
    name: '7. MongoDB Cluster',
    shortRole: 'Document Store & B-Tree Indexes',
    category: '07 · Persistence',
    accent: '#059669',
    position: [0, 0, -8.2],
    cameraOffset: [3.4, 3.2, 4.8],
    summary:
      'Distributed document database cluster with Mongoose schema validation, compound indexing, and isolated demo collections.',
    specs: [
      { label: 'Order', value: 'Stage 07 · Database Tier' },
      { label: 'Engine', value: 'MongoDB + Mongoose ODM' },
      { label: 'Module', value: 'Module C: MongoDB Lab (Phase 3)' },
    ],
    concepts: [
      'Schema modeling and query execution plans',
      'Collection scans vs indexed lookups',
      'Safe parameterized CRUD operations',
    ],
  },
  {
    id: 'monitoring-terminal',
    name: '8. Monitoring',
    shortRole: 'Live Metrics & Telemetry',
    category: '08 · Observability',
    accent: '#0F172A',
    position: [4.8, 0, -6.0],
    cameraOffset: [2.4, 2.8, 4.4],
    summary:
      'Real-time observability station tracking request throughput, error rates, response timings, and active Socket.IO connections.',
    specs: [
      { label: 'Order', value: 'Stage 08 · Telemetry' },
      { label: 'Stream', value: 'Socket.IO Telemetry Events' },
      { label: 'Module', value: 'Module G: Monitoring (Phase 5)' },
    ],
    concepts: [
      'Structured request logging and correlation',
      'Separating real server metrics from demo simulations',
      'Health endpoint (/api/health) readiness checks',
    ],
  },
];

export const REQUEST_FLOWS = [
  {
    id: 'health',
    label: 'GET /api/health',
    processedAt: 'server-racks',
    processedLabel: 'Processed at Express Server (200 OK)',
    hops: ['client-nodes', 'network-hub', 'load-balancer', 'api-gateway', 'server-racks'],
  },
  {
    id: 'cache',
    label: 'GET /api/projects (Cache Hit)',
    processedAt: 'cache-server',
    processedLabel: 'Processed at Redis Cache (HIT · 2ms)',
    hops: ['client-nodes', 'network-hub', 'load-balancer', 'api-gateway', 'server-racks', 'cache-server'],
  },
  {
    id: 'auth',
    label: 'POST /api/login',
    processedAt: 'security-auth',
    processedLabel: 'Processed at Auth & JWT (bcrypt + Token Signed)',
    hops: ['client-nodes', 'network-hub', 'load-balancer', 'api-gateway', 'security-auth'],
  },
  {
    id: 'db',
    label: 'POST /api/project',
    processedAt: 'database-cluster',
    processedLabel: 'Processed at MongoDB Cluster (201 Created)',
    hops: ['client-nodes', 'network-hub', 'load-balancer', 'api-gateway', 'security-auth', 'api-gateway', 'server-racks', 'database-cluster'],
  },
];

export const DEFAULT_CAMERA_POSITION = [13.5, 10.0, 15.5];
export const DEFAULT_CAMERA_TARGET = [0, 0.5, 1.5];
