import { test } from 'node:test'
import assert from 'node:assert/strict'
import { expression } from '../src/components/lab/expression.js'

test('the greeting smiles, glances, blinks and then turns in surprise', () => {
  assert.equal(expression(1,true).smile, 1)
  assert.ok(expression(3,true).gaze > 0)
  assert.equal(expression(4,true).blink, 1)
  assert.equal(expression(4,true).turn, 0)
  assert.equal(expression(5,true).blink, 0)
  assert.equal(expression(5,true).open, 1)
  assert.equal(expression(5,true).turn, 1)
  assert.ok(expression(5,true).gaze < 0)
  assert.deepEqual(expression(9.99,true), expression(0,true))
  assert.deepEqual(expression(10,true), expression(0,true))
})

test('typing keeps the gaze on the monitor through the greeting cycle', () => {
  for (let frame=0; frame<240; frame++) {
    const { turn, smile, open, lift } = expression(frame/24,false)
    assert.equal(turn,0)
    assert.equal(smile,0)
    assert.equal(open,0)
    assert.ok(lift < 0)
  }
})
