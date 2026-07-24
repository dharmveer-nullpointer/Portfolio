import { test } from 'node:test'
import assert from 'node:assert/strict'
import { CONNECTIONS, STATIONS } from '../src/data/labNodes.js'
import { REQUEST_FLOWS, newSimulation, simulate } from '../src/data/simulation.js'

function send(id, session) {
  let run = simulate(newSimulation(id, session), { type: 'play' })
  for (let i = 1; i < run.trace.steps.length; i++) {
    run = simulate(run, { type: 'tick' })
    assert.equal(run.index, i)
  }
  assert.equal(run.state, 'done')
  return run
}

test('every request and response follows links shown in the diagram', () => {
  for (const { id } of REQUEST_FLOWS) {
    for (const session of [undefined, send('auth', send('cache').session).session]) {
      const { steps } = send(id, session).trace
      assert.equal(steps[0].id, 'client-nodes')
      assert.equal(steps.at(-1).id, 'client-nodes')
      for (let i = 1; i < steps.length; i++) {
        const from = steps[i-1].id, to = steps[i].id
        assert.ok(STATIONS[to])
        assert.ok(CONNECTIONS.some(edge => edge.includes(from) && edge.includes(to)), from + ' to ' + to)
      }
    }
  }
})

test('reading twice skips the database until an authorized write invalidates the cache', () => {
  const miss = send('cache')
  const hit = send('cache', miss.session)
  assert.equal(hit.session.hits, 1)
  assert.ok(hit.trace.steps.length < miss.trace.steps.length)
  assert.ok(!hit.trace.steps.some(step => step.id === 'database-cluster'))
  const denied = send('db',hit.session)
  assert.equal(denied.trace.status, 401)
  assert.equal(denied.session.cached, true)
  assert.ok(!denied.trace.steps.some(step => step.id === 'database-cluster'))
  const login = send('auth',denied.session)
  const created = send('db',login.session)
  assert.equal(created.trace.status, 201)
  assert.deepEqual(created.session, { signedIn:true, cached:false, requests:5, hits:1, errors:1 })
  assert.equal(send('cache',created.session).trace.steps.length, miss.trace.steps.length)
})

test('a paused or cancelled request cannot update the session', () => {
  const run = newSimulation('auth')
  let paused = simulate(run,{type:'next'})
  for (let i=2; i<run.trace.steps.length-1; i++) paused = simulate(paused, {type:'next'})
  assert.equal(paused.state, 'paused')
  assert.equal(simulate(paused,{type:'tick'}), paused)
  assert.equal(paused.session.signedIn, false)
  assert.deepEqual(simulate(paused,{type:'cancel'}),run)
  const done = simulate(paused,{type:'next'})
  assert.equal(done.session.signedIn, true)
  assert.equal(simulate(done,{type:'tick'}),done)
  assert.deepEqual(simulate(done,{type:'reset'}),run)
})
