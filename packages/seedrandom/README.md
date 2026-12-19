# @useful-libs/seedrandom

Tiny deterministic pseudo-random number generator factory (mulberry32). The same seed always yields the same sequence — useful for tests, procedural generation and reproducible demos.

## Install

```bash
npm install @useful-libs/seedrandom
pnpm add @useful-libs/seedrandom
```

## Usage

```ts
import { seedrandom } from '@useful-libs/seedrandom'

const rand = seedrandom('demo')
rand() // same value on every run
rand() // next value in the sequence
```

## API

### `seedrandom(seed: string | number): () => number`

Returns a generator function producing floats in `[0, 1)`. String seeds are hashed to 32 bits; number seeds are used as-is (`>>> 0`).

## License

MIT
