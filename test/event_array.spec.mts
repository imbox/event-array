import assert from 'node:assert/strict'
import { type EventEmitter, once } from 'node:events'
import { createRequire } from 'node:module'
import { describe, it } from 'node:test'
import EventArray from 'event-array'

describe('EventArray', function () {
  it('can be loaded with require', function () {
    const require = createRequire(import.meta.url)
    assert.equal(require('event-array'), EventArray)
  })

  it('treats a single number as an item, not a length', function () {
    assert.deepEqual(Array.from(new EventArray(3)), [3])
  })

  it('once', function () {
    const ea = new EventArray<number>()
    let eventValues: number[] = []
    ea.once('push', function (...pushed) {
      eventValues = pushed
    })
    ea.push(1, 2, 3)
    assert.deepEqual(eventValues, [1, 2, 3])
    assert.deepEqual(Array.from(ea), [1, 2, 3])
  })

  it('works with events.once', async function () {
    const ea = new EventArray<number>()
    setTimeout(() => ea.push(1, 2))
    // Node's types ask for a full EventEmitter, but once() only uses on, once and removeListener
    assert.deepEqual(await once(ea as unknown as EventEmitter, 'push'), [1, 2])
  })

  it('returns plain arrays from methods that create a new array', function () {
    const ea = new EventArray(1, 2, 3)
    assert.deepEqual(ea.map(x => x + 1), [2, 3, 4])
    assert.deepEqual(ea.flatMap(x => [x, x]), [1, 1, 2, 2, 3, 3])
    assert.deepEqual(ea.filter(x => x > 1), [2, 3])
    assert.deepEqual(ea.slice(1), [2, 3])
  })

  it('async iterable', async function () {
    const ea = new EventArray<number>()

    setTimeout(() => ea.push(1))
    setTimeout(() => ea.push(2))
    setTimeout(() => ea.push(3))

    const values = []
    for await (const val of ea) {
      values.push(val)
      if (values.length === 3) break
    }
    assert.deepEqual(values, [[1], [2], [3]])
  })
})
