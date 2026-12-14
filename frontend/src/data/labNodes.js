export const LAB_NODES = [
  {
    id: 'client-nodes', name: 'Ishika', role: 'Browser client', color: '#eaa4cb',
    position: [-5.4, 0, 5.2], cameraOffset: [2.4, 1.8, 4],
    summary: 'Ishika starts the request in her browser. When the response arrives, her terminal shows the HTTP status and the result.',
    concepts: ['HTTP requests', 'Session cookies', 'JSON responses'],
  },
  {
    id: 'network-hub', name: 'Network hub', role: 'Ingress', color: '#70c5ff',
    position: [0, 0, 5.2], cameraOffset: [2.8, 2.8, 4.6],
    summary: 'The edge accepts the connection, terminates TLS and forwards the request to the load balancer. The response follows the same connection back.',
    concepts: ['TCP and TLS', 'Reverse proxy', 'Connection reuse'],
  },
  {
    id: 'load-balancer', name: 'Load balancer', role: 'Traffic distribution', color: '#bea6ff',
    position: [5.4, 0, 5.2], cameraOffset: [2.3, 2.5, 4.8],
    summary: 'The balancer picks a healthy gateway instance. This model alternates between two instances to demonstrate round-robin routing.',
    concepts: ['Health checks', 'Round robin', 'Failover'],
  },
  {
    id: 'api-gateway', name: 'API gateway', role: 'Routing', color: '#74c7ff',
    position: [5.4, 0, 0], cameraOffset: [3.4, 3.2, 4.8],
    summary: 'The gateway matches the method and path to a handler. Project writes go through an authorization check before reaching the application.',
    concepts: ['Middleware', 'Route matching', 'Rate limits'],
  },
  {
    id: 'security-auth', name: 'Auth & JWT', role: 'Access control', color: '#c49cff',
    position: [5.4, 0, -5.2], cameraOffset: [2.4, 2.8, 4.6],
    summary: 'Signing in creates a simulated session. The gateway checks that session on every write and returns 401 if it is missing. No real credentials are used.',
    concepts: ['Session state', 'Token verification', 'Authorization'],
  },
  {
    id: 'server-racks', name: 'Node.js servers', role: 'Application logic', color: '#80cfff',
    position: [0, 0, 0], cameraOffset: [3.6, 3.2, 4.8],
    summary: 'Express runs the handler for each request. The health check returns immediately. Project reads and writes also need the cache or database.',
    concepts: ['Event loop', 'Async I/O', 'Express handlers'],
  },
  {
    id: 'cache-server', name: 'Redis cache', role: 'Fast reads', color: '#ff909d',
    position: [-5.4, 0, 0], cameraOffset: [-2.6, 2.8, 4.6],
    summary: 'The first read misses the cache. The server fetches the list from MongoDB and caches a copy. Further reads can skip MongoDB until a write invalidates that copy.',
    concepts: ['Cache aside', 'Cache hits', 'Invalidation'],
  },
  {
    id: 'database-cluster', name: 'MongoDB', role: 'Persistence', color: '#76e8c1',
    position: [0, 0, -5.2], cameraOffset: [3.4, 3.2, 4.8],
    summary: 'MongoDB holds the source records. A cache miss reads the project list here. An authorized write creates a record before the cache is invalidated.',
    concepts: ['Documents', 'Indexes', 'Write acknowledgement'],
  },
  {
    id: 'monitoring-terminal', name: 'Monitoring', role: 'Observability', color: '#fdd293',
    position: [-5.4, 0, -5.2], cameraOffset: [2.4, 2.8, 4.4],
    summary: 'This station counts completed requests in this lab session, including failed writes and cache hits. Resetting the simulation clears the counters.',
    concepts: ['Request counts', 'Errors', 'Cache metrics'],
  },
]

export const STATIONS = Object.fromEntries(LAB_NODES.map(node => [node.id, node]))

export const CONNECTIONS = [
  ['client-nodes', 'network-hub'],
  ['network-hub', 'load-balancer'],
  ['load-balancer', 'api-gateway'],
  ['api-gateway', 'security-auth'],
  ['api-gateway', 'server-racks'],
  ['server-racks', 'cache-server'],
  ['server-racks', 'database-cluster'],
  ['database-cluster', 'monitoring-terminal'],
]
