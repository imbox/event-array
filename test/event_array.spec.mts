import assert from 'node:assert/strict'
import { describe, it } from 'node:test'
import EventArray from 'event-array'

describe('EventArray', function () {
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

  it('map', function () {
    const ea = new EventArray<number>()
    ea.push(1, 2, 3)
    assert.deepEqual(ea.map(x => x + 1), [2, 3, 4])
  })

  it('flatMap', function () {
    const ea = new EventArray('1', '2', '3')
    assert.deepEqual(ea.flatMap(x => [x + 'a']), ['1a', '2a', '3a'])
  })

  it('map and flatMap pass thisArg to the callback', function () {
    const ea = new EventArray('1', '2')
    const thisArg = { suffix: 'a' }
    assert.deepEqual(ea.map(function (this: typeof thisArg, x) { return x + this.suffix }, thisArg), ['1a', '2a'])
    assert.deepEqual(ea.flatMap(function (this: typeof thisArg, x) { return [x + this.suffix] }, thisArg), ['1a', '2a'])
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
