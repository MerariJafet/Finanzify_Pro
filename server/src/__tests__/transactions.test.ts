import request from 'supertest';
import app from '../index';

async function getAuthToken(suffix = ''): Promise<string> {
  const email = `txn-user${suffix}@example.com`;
  const res = await request(app).post('/api/auth/register').send({
    email,
    name: 'Txn Test User',
    password: 'TestPass123!',
  });
  return res.body.token;
}

describe('POST /api/transactions', () => {
  let token: string;

  beforeEach(async () => {
    token = await getAuthToken(Date.now().toString());
  });

  it('creates a transaction with valid data', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category_id: 1,
        amount: 1500.5,
        currency: 'USD',
        description: 'Test salary',
        date: '2026-03-01',
      });
    expect(res.status).toBe(201);
    expect(res.body.transaction).toHaveProperty('id');
    expect(res.body.transaction.amount).toBe(1500.5);
    expect(res.body.transaction.currency).toBe('USD');
  });

  it('rejects transaction with invalid currency', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({
        category_id: 1,
        amount: 100,
        currency: 'BTC',
        date: '2026-03-01',
      });
    expect(res.status).toBe(400);
    expect(res.body.error).toMatch(/Invalid currency/i);
  });

  it('rejects negative amount', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category_id: 1, amount: -100, date: '2026-03-01' });
    expect(res.status).toBe(400);
  });

  it('rejects missing required fields', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ amount: 100 }); // missing category_id and date
    expect(res.status).toBe(400);
  });

  it('rejects unauthenticated request', async () => {
    const res = await request(app)
      .post('/api/transactions')
      .send({ category_id: 1, amount: 100, date: '2026-03-01' });
    expect(res.status).toBe(401);
  });
});

describe('GET /api/transactions', () => {
  let token: string;

  beforeEach(async () => {
    token = await getAuthToken(Date.now().toString());
    // Seed one transaction
    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category_id: 1, amount: 500, date: '2026-03-01' });
  });

  it('lists transactions for authenticated user', async () => {
    const res = await request(app)
      .get('/api/transactions')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('transactions');
    expect(res.body).toHaveProperty('pagination');
    expect(Array.isArray(res.body.transactions)).toBe(true);
    expect(res.body.transactions.length).toBeGreaterThan(0);
  });

  it('paginates results correctly', async () => {
    const res = await request(app)
      .get('/api/transactions?page=1&limit=5')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.pagination.page).toBe(1);
    expect(res.body.pagination.limit).toBe(5);
  });

  it('filters by currency', async () => {
    // Add a EUR transaction
    await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category_id: 1, amount: 200, currency: 'EUR', date: '2026-03-01' });

    const res = await request(app)
      .get('/api/transactions?currency=EUR')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.transactions.every((t: any) => t.currency === 'EUR')).toBe(true);
  });
});

describe('DELETE /api/transactions/:id', () => {
  let token: string;
  let txnId: number;

  beforeEach(async () => {
    token = await getAuthToken(Date.now().toString());
    const create = await request(app)
      .post('/api/transactions')
      .set('Authorization', `Bearer ${token}`)
      .send({ category_id: 1, amount: 300, date: '2026-03-01' });
    txnId = create.body.transaction.id;
  });

  it('deletes an owned transaction', async () => {
    const res = await request(app)
      .delete(`/api/transactions/${txnId}`)
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(200);
    expect(res.body.message).toMatch(/deleted/i);
  });

  it('returns 404 for non-existent transaction', async () => {
    const res = await request(app)
      .delete('/api/transactions/99999')
      .set('Authorization', `Bearer ${token}`);
    expect(res.status).toBe(404);
  });
});
