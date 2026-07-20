export const REQUEST_FLOWS = [
  { id: 'health', method: 'GET', path: '/api/health', hint: 'Follow a health check from Ishika’s browser to Express and back.' },
  { id: 'cache', method: 'GET', path: '/api/project', hint: 'Read twice to compare a cache miss with a cache hit.' },
  { id: 'auth', method: 'POST', path: '/api/login', hint: 'Start a simulated session to unlock project writes.' },
  { id: 'db', method: 'POST', path: '/api/project', hint: 'Try a write before and after signing in to see the access check.' },
]

const emptySession = { signedIn: false, cached: false, requests: 0, errors: 0, hits: 0 }

// A trace is a snapshot. Commit its effects only when the response reaches the client.
export function buildTrace(flow, session) {
  const steps = []
  const hop = (id, detail, phase = 'request') => steps.push({ id, detail, phase })
  const result = { ...session, requests: session.requests + 1 }
  const write = flow.id === 'db'
  const login = flow.id === 'auth'
  let status = 200
  let message = 'Express is healthy'
  hop('client-nodes', 'Send the request from the browser')
  hop('network-hub', 'Accept the HTTPS connection')
  hop('load-balancer', 'Select gateway ' + (session.requests % 2 ? 'B' : 'A'))
  hop('api-gateway', 'Match ' + flow.method + ' ' + flow.path)

  if (login) {
    hop('security-auth', 'Issue a demo session token', 'processing')
    result.signedIn = true
    message = 'Signed in. Try POST /api/project.'
  } else if (write && !session.signedIn) {
    hop('security-auth', 'Reject the missing session token', 'processing')
    status = 401
    result.errors++
    message = 'Sign in with POST /api/login first.'
  } else {
    if (write) {
      hop('security-auth', 'Verify the session token')
      hop('api-gateway', 'Allow the write')
    }
    if (flow.id === 'health') {
      hop('server-racks', 'Check the application process', 'processing')
    } else if (write) {
      hop('server-racks', 'Validate the project')
      hop('database-cluster', 'Insert the project', 'processing')
      hop('server-racks', 'Confirm the write', 'processing')
      hop('cache-server', 'Invalidate the project list', 'processing')
      status = 201
      message = 'Project created. Cache cleared.'
      result.cached = false
    } else {
      hop('server-racks', 'Look up the project list')
      if (session.cached) {
        hop('cache-server', 'HIT · Return cached projects', 'processing')
        result.hits++
        message = 'Cache hit. No database read.'
      } else {
        hop('cache-server', 'MISS · No cached copy', 'processing')
        hop('server-racks', 'Request fresh data', 'processing')
        hop('database-cluster', 'Read the project list', 'processing')
        hop('server-racks', 'Prepare the cache entry', 'processing')
        hop('cache-server', 'Store a copy of the list', 'processing')
        result.cached = true
        message = 'Cache miss. Read again for a hit.'
      }
    }
    if (flow.id !== 'health') hop('server-racks', 'Serialize the result as JSON', 'response')
  }
  hop('api-gateway', 'Set HTTP status ' + status, 'response')
  hop('load-balancer', 'Return the response', 'response')
  hop('network-hub', 'Forward the response to the client', 'response')
  hop('client-nodes', message, 'response')
  return { steps, status, message, result }
}

export function newSimulation(id = 'health', session = emptySession) {
  const flow = REQUEST_FLOWS.find(item => item.id === id)
  return { flow, session, trace: buildTrace(flow, session), index: 0, state: 'ready' }
}

export function simulate(run, action) {
  switch (action.type) {
    case 'select': return newSimulation(action.id, run.session)
    case 'reset': return newSimulation(run.flow.id)
    case 'cancel': return newSimulation(run.flow.id, run.session)
    case 'play': {
      const next = run.state === 'done' ? newSimulation(run.flow.id, run.session) : run
      return { ...next, state: 'running' }
    }
    case 'pause': return { ...run, state: 'paused' }
    case 'next':
    case 'tick': {
      if (run.state === 'done' || (action.type === 'tick' && run.state !== 'running')) return run
      const index = run.index + 1
      if (index === run.trace.steps.length - 1) {
        return { ...run, index, session: run.trace.result, state: 'done' }
      }
      return { ...run, index, state: action.type === 'tick' ? 'running' : 'paused' }
    }
    default: return run
  }
}
