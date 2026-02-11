import Database from 'better-sqlite3';
import { v4 as uuidv4 } from 'uuid';

const db = new Database('formdata.db');

export function initDatabase() {
    db.exec(`
    CREATE TABLE IF NOT EXISTS form_entries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
    console.log('✅ Database initialized');
}

export function insertEntry(name, email, message) {
    const id = uuidv4();
    const stmt = db.prepare(
        'INSERT INTO form_entries (id, name, email, message) VALUES (?, ?, ?, ?)'
    );
    stmt.run(id, name, email, message);
    return { id, name, email, message, created_at: new Date().toISOString() };
}

export function getAllEntries() {
    const stmt = db.prepare(
        'SELECT * FROM form_entries ORDER BY created_at DESC'
    );
    return stmt.all();
}

export default db;