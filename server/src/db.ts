import Database from 'better-sqlite3';
import bcrypt from 'bcryptjs';
import path from 'path';
import fs from 'fs';

// DB_PATH can be overridden via env var (used in tests for :memory: isolation)
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'finanzify.db');

const db = new Database(DB_PATH);

// Enable WAL mode for better performance
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

export function initializeDatabase() {
  // Create tables
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      icon TEXT NOT NULL,
      color TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('income', 'expense'))
    );

    CREATE TABLE IF NOT EXISTS transactions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      currency TEXT NOT NULL DEFAULT 'USD',
      description TEXT,
      date TEXT NOT NULL,
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );

    CREATE TABLE IF NOT EXISTS budgets (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      category_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      month INTEGER NOT NULL,
      year INTEGER NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (category_id) REFERENCES categories(id)
    );
  `);

  // Check if already seeded
  const userCount = db.prepare('SELECT COUNT(*) as count FROM users').get() as { count: number };
  if (userCount.count > 0) {
    console.log('Database already seeded.');
    return;
  }

  console.log('Seeding database...');

  // Seed categories
  const insertCategory = db.prepare('INSERT INTO categories (name, icon, color, type) VALUES (?, ?, ?, ?)');
  const categories = [
    // Income
    { name: 'Salary', icon: '💼', color: '#10b981', type: 'income' },
    { name: 'Freelance', icon: '💻', color: '#06b6d4', type: 'income' },
    { name: 'Investments', icon: '📈', color: '#8b5cf6', type: 'income' },
    { name: 'Bonuses', icon: '🎁', color: '#f59e0b', type: 'income' },
    // Expense
    { name: 'Housing', icon: '🏠', color: '#6366f1', type: 'expense' },
    { name: 'Food & Dining', icon: '🍔', color: '#f97316', type: 'expense' },
    { name: 'Transport', icon: '🚗', color: '#3b82f6', type: 'expense' },
    { name: 'Entertainment', icon: '🎬', color: '#ec4899', type: 'expense' },
    { name: 'Healthcare', icon: '💊', color: '#ef4444', type: 'expense' },
    { name: 'Shopping', icon: '🛍️', color: '#a855f7', type: 'expense' },
    { name: 'Utilities', icon: '⚡', color: '#eab308', type: 'expense' },
    { name: 'Education', icon: '📚', color: '#14b8a6', type: 'expense' },
    { name: 'Travel', icon: '✈️', color: '#0ea5e9', type: 'expense' },
    { name: 'Subscriptions', icon: '📱', color: '#d946ef', type: 'expense' },
  ];

  const categoryIds: number[] = [];
  for (const cat of categories) {
    const result = insertCategory.run(cat.name, cat.icon, cat.color, cat.type) as { lastInsertRowid: number };
    categoryIds.push(result.lastInsertRowid as number);
  }

  // Seed demo user
  const passwordHash = bcrypt.hashSync('Demo2024!', 10);
  const insertUser = db.prepare('INSERT INTO users (email, name, password_hash) VALUES (?, ?, ?)');
  const userResult = insertUser.run('demo@finanzify.pro', 'Alex Rivera', passwordHash) as { lastInsertRowid: number };
  const userId = userResult.lastInsertRowid as number;

  // Category ID mapping (1-indexed from DB)
  // income: 1=Salary, 2=Freelance, 3=Investments, 4=Bonuses
  // expense: 5=Housing, 6=Food, 7=Transport, 8=Entertainment, 9=Healthcare, 10=Shopping, 11=Utilities, 12=Education, 13=Travel, 14=Subscriptions

  const insertTransaction = db.prepare(
    'INSERT INTO transactions (user_id, category_id, amount, currency, description, date) VALUES (?, ?, ?, ?, ?, ?)'
  );

  // Generate transactions for the last 6 months
  const now = new Date('2026-03-16');
  const transactions = [
    // Month -6 (September 2025)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - September', daysAgo: 167 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - September', daysAgo: 165 },
    { catId: 6, amount: 320, currency: 'USD', desc: 'Groceries - Whole Foods', daysAgo: 163 },
    { catId: 7, amount: 89, currency: 'USD', desc: 'Gas Station', daysAgo: 162 },
    { catId: 11, amount: 145, currency: 'USD', desc: 'Electric & Internet Bills', daysAgo: 161 },
    { catId: 14, amount: 47.97, currency: 'USD', desc: 'Netflix, Spotify, Adobe', daysAgo: 160 },
    { catId: 6, amount: 78, currency: 'MXN', desc: 'Taqueria El Poblano', daysAgo: 158 },
    { catId: 8, amount: 55, currency: 'USD', desc: 'Cinema - Avengers', daysAgo: 157 },
    { catId: 2, amount: 800, currency: 'EUR', desc: 'Freelance - Logo Design', daysAgo: 155 },
    { catId: 10, amount: 230, currency: 'USD', desc: 'Amazon Shopping', daysAgo: 153 },

    // Month -5 (October 2025)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - October', daysAgo: 137 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - October', daysAgo: 135 },
    { catId: 6, amount: 285, currency: 'USD', desc: 'Weekly Groceries', daysAgo: 133 },
    { catId: 7, amount: 120, currency: 'MXN', desc: 'Uber rides', daysAgo: 131 },
    { catId: 3, amount: 340, currency: 'USD', desc: 'Stock Dividends', daysAgo: 130 },
    { catId: 9, amount: 190, currency: 'USD', desc: 'Dentist Appointment', daysAgo: 129 },
    { catId: 13, amount: 650, currency: 'EUR', desc: 'Weekend Trip to Paris', daysAgo: 127 },
    { catId: 14, amount: 47.97, currency: 'USD', desc: 'Monthly Subscriptions', daysAgo: 125 },
    { catId: 11, amount: 155, currency: 'USD', desc: 'Utility Bills', daysAgo: 124 },
    { catId: 6, amount: 95, currency: 'USD', desc: 'Restaurant - Birthday Dinner', daysAgo: 122 },

    // Month -4 (November 2025)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - November', daysAgo: 107 },
    { catId: 4, amount: 1200, currency: 'USD', desc: 'Year-End Bonus', daysAgo: 106 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - November', daysAgo: 105 },
    { catId: 6, amount: 410, currency: 'USD', desc: 'Thanksgiving groceries + restaurants', daysAgo: 103 },
    { catId: 10, amount: 580, currency: 'USD', desc: 'Black Friday Shopping', daysAgo: 100 },
    { catId: 7, amount: 95, currency: 'USD', desc: 'Gas & Parking', daysAgo: 99 },
    { catId: 12, amount: 299, currency: 'USD', desc: 'Online Course - React Advanced', daysAgo: 97 },
    { catId: 8, amount: 85, currency: 'MXN', desc: 'Concert Tickets', daysAgo: 95 },
    { catId: 14, amount: 47.97, currency: 'USD', desc: 'Monthly Subscriptions', daysAgo: 95 },
    { catId: 11, amount: 178, currency: 'USD', desc: 'Utility Bills - November', daysAgo: 94 },

    // Month -3 (December 2025)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - December', daysAgo: 77 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - December', daysAgo: 75 },
    { catId: 6, amount: 520, currency: 'USD', desc: 'Christmas groceries & parties', daysAgo: 73 },
    { catId: 10, amount: 840, currency: 'USD', desc: 'Christmas Gifts Shopping', daysAgo: 71 },
    { catId: 13, amount: 1200, currency: 'USD', desc: 'New Year Trip - Mexico City', daysAgo: 68 },
    { catId: 2, amount: 1500, currency: 'EUR', desc: 'Freelance - Web App Project', daysAgo: 67 },
    { catId: 8, amount: 200, currency: 'MXN', desc: 'New Year Eve Party', daysAgo: 65 },
    { catId: 14, amount: 47.97, currency: 'USD', desc: 'Monthly Subscriptions', daysAgo: 65 },
    { catId: 11, amount: 190, currency: 'USD', desc: 'Utility Bills - December', daysAgo: 64 },
    { catId: 9, amount: 75, currency: 'USD', desc: 'Pharmacy - Cold Medicine', daysAgo: 62 },

    // Month -2 (January 2026)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - January', daysAgo: 47 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - January', daysAgo: 45 },
    { catId: 6, amount: 298, currency: 'USD', desc: 'Groceries & Meal Prep', daysAgo: 43 },
    { catId: 7, amount: 110, currency: 'USD', desc: 'Transportation - Gas & Uber', daysAgo: 41 },
    { catId: 3, amount: 420, currency: 'USD', desc: 'ETF Dividends Q4', daysAgo: 40 },
    { catId: 12, amount: 49, currency: 'USD', desc: 'Coursera Monthly Subscription', daysAgo: 38 },
    { catId: 10, amount: 145, currency: 'USD', desc: 'Clothing - Winter Sale', daysAgo: 36 },
    { catId: 14, amount: 47.97, currency: 'USD', desc: 'Monthly Subscriptions', daysAgo: 35 },
    { catId: 11, amount: 162, currency: 'USD', desc: 'Utility Bills - January', daysAgo: 34 },
    { catId: 8, amount: 60, currency: 'USD', desc: 'Board Games Night', daysAgo: 32 },

    // Month -1 (February 2026)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - February', daysAgo: 17 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - February', daysAgo: 15 },
    { catId: 6, amount: 265, currency: 'USD', desc: 'Groceries', daysAgo: 13 },
    { catId: 8, amount: 120, currency: 'USD', desc: "Valentine's Day Dinner", daysAgo: 12 },
    { catId: 2, amount: 600, currency: 'EUR', desc: 'Freelance - UI Design Sprint', daysAgo: 10 },
    { catId: 7, amount: 88, currency: 'USD', desc: 'Gas & Transport', daysAgo: 9 },
    { catId: 14, amount: 47.97, currency: 'USD', desc: 'Monthly Subscriptions', daysAgo: 8 },
    { catId: 11, amount: 148, currency: 'USD', desc: 'Utility Bills - February', daysAgo: 7 },
    { catId: 9, amount: 250, currency: 'USD', desc: 'Annual Physical Checkup', daysAgo: 6 },
    { catId: 10, amount: 195, currency: 'MXN', desc: 'Mercado Local Shopping', daysAgo: 4 },

    // Current month (March 2026)
    { catId: 1, amount: 5500, currency: 'USD', desc: 'Monthly Salary - March', daysAgo: 2 },
    { catId: 5, amount: 1800, currency: 'USD', desc: 'Rent Payment - March', daysAgo: 1 },
    { catId: 6, amount: 145, currency: 'USD', desc: 'Weekly Groceries', daysAgo: 1 },
    { catId: 3, amount: 380, currency: 'USD', desc: 'Investment Returns - March', daysAgo: 0 },
  ];

  const insertTxn = db.transaction(() => {
    for (const t of transactions) {
      const date = new Date(now);
      date.setDate(date.getDate() - t.daysAgo);
      const dateStr = date.toISOString().split('T')[0];
      insertTransaction.run(userId, t.catId, t.amount, t.currency, t.desc, dateStr);
    }
  });
  insertTxn();

  // Seed budgets for current month
  const insertBudget = db.prepare('INSERT INTO budgets (user_id, category_id, amount, month, year) VALUES (?, ?, ?, ?, ?)');
  const budgets = [
    { catId: 5, amount: 1800 },
    { catId: 6, amount: 400 },
    { catId: 7, amount: 150 },
    { catId: 8, amount: 200 },
    { catId: 9, amount: 300 },
    { catId: 10, amount: 300 },
    { catId: 11, amount: 200 },
    { catId: 12, amount: 100 },
    { catId: 14, amount: 60 },
  ];

  const budgetInsert = db.transaction(() => {
    for (const b of budgets) {
      insertBudget.run(userId, b.catId, b.amount, 3, 2026);
    }
  });
  budgetInsert();

  console.log('Database seeded successfully!');
}

export default db;
