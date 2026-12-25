# event-array

An array that emits a `push` event when items are added. Useful in tests, for
collecting messages and waiting for them to arrive.

```sh
npm install event-array
```

Requires Node.js 22.12 or later. Works with both `import` and `require`.

```js
import { once } from 'node:events'
import EventArray from 'event-array'

const messages = new EventArray()

// Listen for new items
messages.on('push', (...items) => console.log(items))

// Wait for the next push
const [message] = await once(messages, 'push')

// Or loop over pushes as they happen
for await (const items of messages) {
  console.log(items)
  if (messages.length >= 3) break
}
```

## Good to know

- Only `push` emits an event. `unshift`, `splice` and `messages[0] = x` do not.
- `once` and `for await` only see items pushed after they start waiting.
- `events.once` works, but TypeScript needs a cast to `EventEmitter`.
- `for await` yields one array per `push` call: `push(1, 2)` yields `[1, 2]`.
- Methods that create a new array, such as `map`, `filter` and `slice`, return a
  plain array.
