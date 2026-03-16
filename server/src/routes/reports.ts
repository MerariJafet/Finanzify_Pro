import { Router, Response } from 'express';
import db from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

// GET /api/reports/transactions
router.get('/transactions', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { startDate, endDate, category, type } = req.query;

  let query = `
    SELECT
      t.id,
      t.date,
      t.amount,
      t.currency,
      t.description,
      c.name as category,
      c.type as type,
      c.icon as icon
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
  `;
  const params: any[] = [userId];

  if (startDate) {
    query += ' AND t.date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND t.date <= ?';
    params.push(endDate);
  }
  if (category) {
    query += ' AND t.category_id = ?';
    params.push(category);
  }
  if (type) {
    query += ' AND c.type = ?';
    params.push(type);
  }

  query += ' ORDER BY t.date DESC, t.id DESC';

  const transactions = db.prepare(query).all(...params) as any[];

  // Summary stats
  const income = transactions.filter((t: any) => t.type === 'income').reduce((sum: number, t: any) => sum + (t.amount as number), 0);
  const expenses = transactions.filter((t: any) => t.type === 'expense').reduce((sum: number, t: any) => sum + (t.amount as number), 0);

  res.json({
    transactions,
    summary: {
      total: transactions.length,
      income,
      expenses,
      net: income - expenses,
    },
  });
});

// GET /api/reports/monthly
router.get('/monthly', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { year = '2026' } = req.query;

  const monthly = db.prepare(`
    SELECT
      strftime('%m', t.date) as month,
      c.type,
      SUM(t.amount) as total,
      COUNT(*) as count
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
    AND strftime('%Y', t.date) = ?
    GROUP BY strftime('%m', t.date), c.type
    ORDER BY month ASC
  `).all(userId, year);

  res.json({ monthly, year });
});

// GET /api/reports/category-analysis
router.get('/category-analysis', (req: AuthRequest, res: Response) => {
  const userId = req.userId;
  const { startDate, endDate } = req.query;

  let dateFilter = '';
  const params: any[] = [userId];

  if (startDate) {
    dateFilter += ' AND t.date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    dateFilter += ' AND t.date <= ?';
    params.push(endDate);
  }

  const analysis = db.prepare(`
    SELECT
      c.id,
      c.name,
      c.icon,
      c.color,
      c.type,
      COUNT(*) as transaction_count,
      SUM(t.amount) as total_amount,
      AVG(t.amount) as avg_amount,
      MIN(t.amount) as min_amount,
      MAX(t.amount) as max_amount
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ? ${dateFilter}
    GROUP BY c.id
    ORDER BY total_amount DESC
  `).all(...params);

  res.json({ analysis });
});

export default router;
