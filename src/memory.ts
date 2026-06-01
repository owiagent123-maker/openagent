import Database from 'better-sqlite3';

export class MemoryStore {
  private db: Database.Database;

  constructor(dbPath: string) {
    this.db = new Database(dbPath === ':memory:' ? undefined : dbPath);
    this.db.exec('CREATE TABLE IF NOT EXISTS memory (key TEXT PRIMARY KEY, value TEXT, updated_at TEXT DEFAULT CURRENT_TIMESTAMP)');
  }

  async save(key: string, value: any): Promise<void> {
    this.db.prepare('INSERT OR REPLACE INTO memory (key, value, updated_at) VALUES (?, ?, datetime("now"))').run(key, JSON.stringify(value));
  }

  async load(key: string): Promise<any> {
    const row = this.db.prepare('SELECT value FROM memory WHERE key = ?').get(key) as any;
    return row ? JSON.parse(row.value) : null;
  }

  async clear(): Promise<void> {
    this.db.exec('DELETE FROM memory');
  }
}
