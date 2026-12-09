import { createHash, randomUUID } from 'node:crypto'
import { mkdir, readFile, rename, stat, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { DmsState } from './types'

/**
 * Metadata persistence. `transact` must apply the mutation atomically and
 * serialize concurrent writers. A PostgreSQL adapter would run the mutation
 * inside a transaction with row-level locks.
 */
export interface MetadataRepository {
  read(): Promise<DmsState>
  transact<T>(mutate: (state: DmsState) => T | Promise<T>): Promise<T>
}

/**
 * Private object storage for document bytes. Objects are write-once: `put`
 * rejects an existing key so historical versions can never be overwritten.
 * An S3 adapter would use `If-None-Match: *` on PutObject and a private bucket.
 */
export interface ObjectStorage {
  put(key: string, bytes: Uint8Array): Promise<void>
  get(key: string): Promise<Uint8Array>
  exists(key: string): Promise<boolean>
}

export function sha256Hex(bytes: Uint8Array) {
  return createHash('sha256').update(bytes).digest('hex')
}

export class FileMetadataRepository implements MetadataRepository {
  private queue: Promise<unknown> = Promise.resolve()
  private cache: DmsState | null = null

  constructor(
    private readonly file: string,
    private readonly seed: () => DmsState | Promise<DmsState>,
  ) {}

  private async load(): Promise<DmsState> {
    if (this.cache) return this.cache
    try {
      this.cache = JSON.parse(await readFile(this.file, 'utf8')) as DmsState
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error
      this.cache = await this.seed()
      await this.persist(this.cache)
    }
    return this.cache
  }

  private async persist(state: DmsState) {
    await mkdir(path.dirname(this.file), { recursive: true })
    const tmp = `${this.file}.${randomUUID()}.tmp`
    await writeFile(tmp, JSON.stringify(state), 'utf8')
    await rename(tmp, this.file)
  }

  async read() {
    await this.queue.catch(() => undefined)
    return structuredClone(await this.load())
  }

  transact<T>(mutate: (state: DmsState) => T | Promise<T>): Promise<T> {
    const run = this.queue.catch(() => undefined).then(async () => {
      const draft = structuredClone(await this.load())
      const result = await mutate(draft)
      await this.persist(draft)
      this.cache = draft
      return result
    })
    this.queue = run
    return run
  }
}

export class LocalObjectStorage implements ObjectStorage {
  constructor(private readonly root: string) {}

  private resolve(key: string) {
    if (!/^[a-zA-Z0-9/_-]+$/.test(key) || key.includes('..')) throw new Error(`Invalid storage key: ${key}`)
    return path.join(this.root, key)
  }

  async put(key: string, bytes: Uint8Array) {
    const target = this.resolve(key)
    await mkdir(path.dirname(target), { recursive: true })
    await writeFile(target, bytes, { flag: 'wx', mode: 0o600 })
  }

  async get(key: string) {
    return new Uint8Array(await readFile(this.resolve(key)))
  }

  async exists(key: string) {
    try {
      await stat(this.resolve(key))
      return true
    } catch {
      return false
    }
  }
}
