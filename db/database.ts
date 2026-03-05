import * as SQLite from 'expo-sqlite';

let db: SQLite.SQLiteDatabase | null = null;

export async function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (db) return db;
  db = await SQLite.openDatabaseAsync('grocery.db');
  await initDatabase(db);
  return db;
}

async function initDatabase(db: SQLite.SQLiteDatabase): Promise<void> {
  await db.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      color TEXT NOT NULL DEFAULT '#B0BEC5',
      icon TEXT NOT NULL DEFAULT '🛒',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS grocery_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      quantity TEXT NOT NULL DEFAULT '1',
      unit TEXT NOT NULL DEFAULT '',
      category TEXT NOT NULL DEFAULT 'Other',
      is_checked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  // 🧬 MIGRATIONS
  const migrations = [
    `ALTER TABLE grocery_items ADD COLUMN note TEXT NOT NULL DEFAULT ''`,
    `ALTER TABLE grocery_items ADD COLUMN checked_at TEXT`
  ];

  for (const migration of migrations) {
    try {
      await db.execAsync(migration);
    } catch (e) {
      console.log('Migration skipped:', migration);
    }
  }
}