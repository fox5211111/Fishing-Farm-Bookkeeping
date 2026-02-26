import Database from 'better-sqlite3';
import path from 'path';

// Initialize database
const db = new Database('fishing_farm.db');

// Enable foreign keys
db.pragma('foreign_keys = ON');

// Initialize Schema
const initSchema = () => {
  // Income Types
  db.exec(`
    CREATE TABLE IF NOT EXISTS income_type (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      unit TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0
    )
  `);

  // Expense Types
  db.exec(`
    CREATE TABLE IF NOT EXISTS expense_type (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0
    )
  `);

  // Fish Types
  db.exec(`
    CREATE TABLE IF NOT EXISTS fish_type (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      is_deleted INTEGER DEFAULT 0
    )
  `);

  // Income
  db.exec(`
    CREATE TABLE IF NOT EXISTS income (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      type_id INTEGER NOT NULL,
      quantity REAL NOT NULL,
      unit_price REAL NOT NULL,
      total_amount REAL NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (type_id) REFERENCES income_type (id)
    )
  `);

  // Expense
  db.exec(`
    CREATE TABLE IF NOT EXISTS expense (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      type_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (type_id) REFERENCES expense_type (id)
    )
  `);

  // Fish Operation
  db.exec(`
    CREATE TABLE IF NOT EXISTS fish_operation (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      fish_type_id INTEGER NOT NULL,
      operation_type TEXT NOT NULL CHECK(operation_type IN ('stocking', 'retrieving')), -- stocking=放鱼, retrieving=回鱼
      quantity REAL,
      weight REAL,
      unit_price REAL,
      total_amount REAL NOT NULL,
      note TEXT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (fish_type_id) REFERENCES fish_type (id)
    )
  `);

  // Settings
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT
    )
  `);

  // Seed initial data if empty
  const incomeTypeCount = db.prepare('SELECT count(*) as count FROM income_type').get() as { count: number };
  if (incomeTypeCount.count === 0) {
    const insertIncomeType = db.prepare('INSERT INTO income_type (name, unit) VALUES (?, ?)');
    insertIncomeType.run('天钓', '元/人/天');
    insertIncomeType.run('时钓', '元/小时');
    insertIncomeType.run('称重', '元/斤');
  }

  const expenseTypeCount = db.prepare('SELECT count(*) as count FROM expense_type').get() as { count: number };
  if (expenseTypeCount.count === 0) {
    const insertExpenseType = db.prepare('INSERT INTO expense_type (name) VALUES (?)');
    insertExpenseType.run('饲料');
    insertExpenseType.run('人工');
    insertExpenseType.run('水电');
    insertExpenseType.run('场地维护');
    insertExpenseType.run('其他');
  }

  const fishTypeCount = db.prepare('SELECT count(*) as count FROM fish_type').get() as { count: number };
  if (fishTypeCount.count === 0) {
    const insertFishType = db.prepare('INSERT INTO fish_type (name) VALUES (?)');
    insertFishType.run('草鱼');
    insertFishType.run('鲫鱼');
    insertFishType.run('青鱼');
    insertFishType.run('鲤鱼');
  }
};

initSchema();

export default db;
