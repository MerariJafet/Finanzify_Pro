import { Router, Response } from 'express';
import db from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

// GET /api/dashboard/summary
router.get('/summary', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const now = new Date('2026-03-16');
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  // Current month income
  const incomeResult = db.prepare(`
    SELECT COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND c.type = 'income'
    AND strftime('%m', t.date) = ? AND strftime('%Y', t.date) = ?
  `).get(userId, currentMonth.toString().padStart(2, '0'), currentYear.toString()) as any;

  // Current month expenses
  const expensesResult = db.prepare(`
    SELECT COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND c.type = 'expense'
    AND strftime('%m', t.date) = ? AND strftime('%Y', t.date) = ?
  `).get(userId, currentMonth.toString().padStart(2, '0'), currentYear.toString()) as any;

  // Previous month expenses (for comparison)
  const prevMonth = currentMonth === 1 ? 12 : currentMonth - 1;
  const prevYear = currentMonth === 1 ? currentYear - 1 : currentYear;
  const prevExpensesResult = db.prepare(`
    SELECT COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND c.type = 'expense'
    AND strftime('%m', t.date) = ? AND strftime('%Y', t.date) = ?
  `).get(userId, prevMonth.toString().padStart(2, '0'), prevYear.toString()) as any;

  // Total balance (all time income - expenses)
  const totalIncomeResult = db.prepare(`
    SELECT COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND c.type = 'income'
  `).get(userId) as any;

  const totalExpensesResult = db.prepare(`
    SELECT COALESCE(SUM(t.amount), 0) as total
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? AND c.type = 'expense'
  `).get(userId) as any;

  // Transaction count this month
  const txnCountResult = db.prepare(`
    SELECT COUNT(*) as count
    FROM transactions t
    WHERE t.user_id = ?
    AND strftime('%m', t.date) = ? AND strftime('%Y', t.date) = ?
  `).get(userId, currentMonth.toString().padStart(2, '0'), currentYear.toString()) as any;

  const income = incomeResult.total;
  const expenses = expensesResult.total;
  const prevExpenses = prevExpensesResult.total;
  const expenseChange = prevExpenses > 0 ? ((expenses - prevExpenses) / prevExpenses) * 100 : 0;

  res.json({
    summary: {
      totalBalance: totalIncomeResult.total - totalExpensesResult.total,
      monthlyIncome: income,
      monthlyExpenses: expenses,
      netSavings: income - expenses,
      expenseChange: Math.round(expenseChange * 10) / 10,
      transactionCount: txnCountResult.count,
    },
  });
});

// GET /api/dashboard/monthly-trend
router.get('/monthly-trend', (req: AuthRequest, res: Response) => {
  const userId = req.userId;

  const trend = db.prepare(`
    SELECT
      strftime('%Y-%m', date) as month,
      SUM(CASE WHEN c.type = 'income' THEN t.amount ELSE 0 END) as income,
      SUM(CASE WHEN c.type = 'expense' THEN t.amount ELSE 0 END) as expenses
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    AND t.date >= date('now', '-6 months')
    GROUP BY strftime('%Y-%m', date)
    ORDER BY month ASC
  `).all(userId);

  res.json({ trend });
});

// GET /api/dashboard/category-breakdown
router.get('/category-breakdown', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { months = '1' } = req.query;

  const breakdown = db.prepare(`
    SELECT
      c.id,
      c.name,
      c.icon,
      c.color,
      c.type,
      SUM(t.amount) as total,
      COUNT(*) as count
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    AND t.date >= date('now', '-' || ? || ' months')
    GROUP BY c.id
    ORDER BY total DESC
  `).all(userId, months);

  res.json({ breakdown });
});

// GET /api/dashboard/budgets
router.get('/budgets', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const now = new Date('2026-03-16');
  const currentMonth = now.getMonth() + 1;
  const currentYear = now.getFullYear();

  const budgets = db.prepare(`
    SELECT
      b.*,
      c.name as category_name,
      c.icon as category_icon,
      c.color as category_color,
      COALESCE((
        SELECT SUM(t.amount)
        FROM transactions t
        WHERE t.user_id = b.user_id
        AND t.category_id = b.category_id
        AND strftime('%m', t.date) = ?
        AND strftime('%Y', t.date) = ?
      ), 0) as spent
    FROM budgets b
    JOIN categories c ON b.category_id = c.id
    WHERE b.user_id = ? AND b.month = ? AND b.year = ?
    ORDER BY c.name
  `).all(
    currentMonth.toString().padStart(2, '0'),
    currentYear.toString(),
    userId,
    currentMonth,
    currentYear
  );

  res.json({ budgets });
});

// GET /api/dashboard/recent-transactions
router.get('/recent-transactions', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { limit = '10' } = req.query;

  const transactions = db.prepare(`
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    ORDER BY t.date DESC, t.id DESC
    LIMIT ?
  `).all(userId, parseInt(limit as string));

  res.json({ transactions });
});

export default router;
