import { Router, Response } from 'express';
import db from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

// GET /api/transactions
router.get('/', (req: AuthRequest, res: Response) => {
  const { page = '1', limit = '20', category, currency, startDate, endDate, search } = req.query;
  const pageNum = parseInt(page as string);
  const limitNum = parseInt(limit as string);
  const offset = (pageNum - 1) * limitNum;

  let query = `
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.user_id = ?
  `;
  const params: any[] = [req.userId];

  if (category) {
    query += ' AND t.category_id = ?';
    params.push(category);
  }
  if (currency) {
    query += ' AND t.currency = ?';
    params.push(currency);
  }
  if (startDate) {
    query += ' AND t.date >= ?';
    params.push(startDate);
  }
  if (endDate) {
    query += ' AND t.date <= ?';
    params.push(endDate);
  }
  if (search) {
    query += ' AND t.description LIKE ?';
    params.push(`%${search}%`);
  }

  const countResult = db.prepare(query.replace('SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type', 'SELECT COUNT(*) as count')).get(...params) as any;
  const total = countResult.count;

  query += ' ORDER BY t.date DESC, t.id DESC LIMIT ? OFFSET ?';
  params.push(limitNum, offset);

  const transactions = db.prepare(query).all(...params);

  res.json({
    transactions,
    pagination: {
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
    },
  });
});

// GET /api/transactions/:id
router.get('/:id', (req: AuthRequest, res: Response) => {
  const transaction = db.prepare(`
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.id = ? AND t.user_id = ?
  `).get(req.params.id, req.userId) as any;

  if (!transaction) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  res.json({ transaction });
});

// POST /api/transactions
router.post('/', (req: AuthRequest, res: Response) => {
  const { category_id, amount, currency, description, date } = req.body;

  if (!category_id || !amount || !date) {
    return res.status(400).json({ error: 'category_id, amount, and date are required' });
  }

  if (isNaN(parseFloat(amount)) || parseFloat(amount) <= 0) {
    return res.status(400).json({ error: 'Amount must be a positive number' });
  }

  const validCurrencies = ['USD', 'EUR', 'MXN', 'GBP', 'JPY'];
  if (currency && !validCurrencies.includes(currency)) {
    return res.status(400).json({ error: 'Invalid currency' });
  }

  const result = db.prepare(
    'INSERT INTO transactions (user_id, category_id, amount, currency, description, date) VALUES (?, ?, ?, ?, ?, ?)'
  ).run(req.userId, category_id, parseFloat(amount), currency || 'USD', description || '', date) as any;

  const newTransaction = db.prepare(`
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(result.lastInsertRowid) as any;

  res.status(201).json({ transaction: newTransaction });
});

// PUT /api/transactions/:id
router.put('/:id', (req: AuthRequest, res: Response) => {
  const existing = db.prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  const { category_id, amount, currency, description, date } = req.body;

  db.prepare(
    'UPDATE transactions SET category_id = COALESCE(?, category_id), amount = COALESCE(?, amount), currency = COALESCE(?, currency), description = COALESCE(?, description), date = COALESCE(?, date) WHERE id = ? AND user_id = ?'
  ).run(
    category_id || null,
    amount ? parseFloat(amount) : null,
    currency || null,
    description !== undefined ? description : null,
    date || null,
    req.params.id,
    req.userId
  );

  const updated = db.prepare(`
    SELECT t.*, c.name as category_name, c.icon as category_icon, c.color as category_color, c.type as category_type
    FROM transactions t
    JOIN categories c ON t.category_id = c.id
    WHERE t.id = ?
  `).get(req.params.id) as any;

  res.json({ transaction: updated });
});

// DELETE /api/transactions/:id
router.delete('/:id', (req: AuthRequest, res: Response) => {
  const existing = db.prepare('SELECT id FROM transactions WHERE id = ? AND user_id = ?').get(req.params.id, req.userId);

  if (!existing) {
    return res.status(404).json({ error: 'Transaction not found' });
  }

  db.prepare('DELETE FROM transactions WHERE id = ? AND user_id = ?').run(req.params.id, req.userId);

  res.json({ message: 'Transaction deleted successfully' });
});

export default router;
