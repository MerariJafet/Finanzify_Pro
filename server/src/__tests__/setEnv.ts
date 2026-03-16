// Set environment variables BEFORE any module imports
process.env.NODE_ENV = 'test';
process.env.DB_PATH = ':memory:';
process.env.JWT_SECRET = 'test-jwt-secret-for-finanzify-testing-only';
