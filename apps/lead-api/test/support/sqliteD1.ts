import { readFileSync, readdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import type { D1DatabaseLike, D1PreparedStatementLike, D1ResultLike } from '../../src/adapters/bindings'

/**
 * Minimal fake of a D1 binding on top of Node's built-in SQLite. D1 is SQLite,
 * so the real migration SQL and the adapter's queries run unchanged.
 */
class SqliteStatement implements D1PreparedStatementLike {
  constructor(
    private readonly db: DatabaseSync,
    private readonly sql: string,
    private readonly values: unknown[] = [],
  ) {}

  bind(...values: unknown[]): D1PreparedStatementLike {
    return new SqliteStatement(this.db, this.sql, values)
  }

  private params(): (string | number | null)[] {
    return this.values.map((v) => (v === undefined ? null : (v as string | number | null)))
  }

  async first<T = Record<string, unknown>>(): Promise<T | null> {
    const row = this.db.prepare(this.sql).get(...this.params())
    return (row as T | undefined) ?? null
  }

  async run<T = Record<string, unknown>>(): Promise<D1ResultLike<T>> {
    const result = this.db.prepare(this.sql).run(...this.params())
    return { results: [], success: true, meta: { changes: Number(result.changes) } }
  }

  async all<T = Record<string, unknown>>(): Promise<D1ResultLike<T>> {
    const rows = this.db.prepare(this.sql).all(...this.params())
    return { results: rows as T[], success: true, meta: {} }
  }
}

export function createSqliteD1(): D1DatabaseLike & { sqlite: DatabaseSync } {
  const sqlite = new DatabaseSync(':memory:')
  // Every migration in order, as `wrangler d1 migrations apply` would run them.
  const dir = new URL('../../migrations/', import.meta.url)
  for (const file of readdirSync(dir)
    .filter((name) => name.endsWith('.sql'))
    .sort())
    sqlite.exec(readFileSync(new URL(file, dir), 'utf8'))
  return {
    sqlite,
    prepare: (query: string) => new SqliteStatement(sqlite, query),
  }
}
