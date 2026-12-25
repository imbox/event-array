import { EventEmitter, on } from 'node:events'

type PushListener<T> = (...items: T[]) => void

class EventArray<T> extends Array<T> {
  // Makes filter, map, slice etc. return plain arrays without an emitter of their own
  static get [Symbol.species] () {
    return Array
  }

  #emitter = new EventEmitter()

  constructor (...items: T[]) {
    // Array treats a single number as a length, so the items are not passed to super()
    super()
    super.push(...items)
  }

  [Symbol.asyncIterator] (): AsyncIterableIterator<T[]> {
    return on(this.#emitter, 'push')
  }

  push (...items: T[]): number {
    const length = super.push(...items)
    this.#emitter.emit('push', ...items)
    return length
  }

  on (eventName: 'push', listener: PushListener<T>): this {
    this.#emitter.on(eventName, listener)
    return this
  }

  once (eventName: 'push', listener: PushListener<T>): this {
    this.#emitter.once(eventName, listener)
    return this
  }

  off (eventName: 'push', listener: PushListener<T>): this {
    this.#emitter.off(eventName, listener)
    return this
  }

  // events.once() calls removeListener, not off
  removeListener (eventName: 'push', listener: PushListener<T>): this {
    return this.off(eventName, listener)
  }

  removeAllListeners (): this {
    this.#emitter.removeAllListeners()
    return this
  }
}

// The 'module.exports' name makes require('event-array') return the class itself
export { EventArray as default, EventArray as 'module.exports' }
