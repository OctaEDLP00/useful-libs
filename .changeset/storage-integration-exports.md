---
'@useful-libs/storage': minor
---

Consolidate the ArkType, Valibot and Zod integration subpaths into direct re-exports of the peer packages (`export * from 'arktype'`, `'valibot'` and `'zod'`) and remove the internal `src/integrations` modules.

Note: the `./zod` subpath no longer re-exports the `zv4` alias, and `./valibot` now requires namespace imports (`import * as v from '@useful-libs/storage/valibot'`) instead of a named `v` export.

Align the Standard Schema issue type with the readonly issue arrays returned by Zod, Valibot and ArkType.
