import type { StorageMigrations } from './types.js'

/**
 * Applies pending migrations in ascending version order.
 *
 * @param data - Data at `from` version.
 * @param from - Stored version.
 * @param to - Configured version.
 * @param migrations - Migration map (missing versions pass through).
 * @returns The migrated data.
 */
export async function runMigrations(
  data: unknown,
  from: number,
  to: number,
  migrations: StorageMigrations | undefined,
): Promise<unknown> {
  let current = data
  for (let v = from + 1; v <= to; v++) {
    const migrate = migrations?.[v]
    if (migrate) current = await migrate(current)
  }
  return current
}
