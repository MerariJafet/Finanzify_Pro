import { Router, Response } from 'express';
import db from '../db';
import { authenticateToken, AuthRequest } from '../middleware/auth';

const router = Router();
router.use(authenticateToken);

// GET /api/categories
router.get('/', (req: AuthRequest, res: Response) => {
  const { type } = req.query;

  let query = 'SELECT * FROM categories';
  const params: any[] = [];

  if (type) {
    query += ' WHERE type = ?';
    params.push(type);
  }

  query += ' ORDER BY type, name';

  const categories = db.prepare(query).all(...params);
  res.json({ categories });
});

// GET /api/categories/:id
router.get('/:id', (req: AuthRequest, res: Response) => {
  const category = db.prepare('SELECT * FROM categories WHERE id = ?').get(req.params.id) as any;

  if (!category) {
    return res.status(404).json({ error: 'Category not found' });
  }

  res.json({ category });
});

export default router;
