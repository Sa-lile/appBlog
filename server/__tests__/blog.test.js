const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

require('dotenv').config();

describe('Blog Backend - MySQL + Auth + Comments', () => {
  let db;

  beforeAll(async () => {
    db = await mysql.createConnection({
      host: process.env.DB_HOST,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME
    });
  });

  afterAll(async () => {
    await db.end();
  });

  // --- Test 1: Hash password
  test('Hash password fonctionne', () => {
    const password = 'testpass123';
    const hash = bcrypt.hashSync(password, 8);
    const isValid = bcrypt.compareSync(password, hash);
    expect(isValid).toBe(true);
  });

  // --- Test 2: JWT token
  test('JWT token valide et invalide', () => {
    const payload = { id: 1 };
    const token = jwt.sign(payload, process.env.JWT_SECRET, { expiresIn: '1h' });

    // Vérifier token valide
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    expect(decoded.id).toBe(1);

    // Vérifier token invalide
    expect(() => {
      jwt.verify(token + 'xyz', process.env.JWT_SECRET);
    }).toThrow();
  });

  // --- Test 3: CRUD Article
  test('CRUD Article', async () => {
    // Get admin user
    const [users] = await db.execute('SELECT id FROM users WHERE is_admin = ? LIMIT 1', [true]);
    const userId = users[0]?.id || 1;

    // CREATE
    const [insertResult] = await db.execute(
      'INSERT INTO articles (title, content, user_id) VALUES (?, ?, ?)',
      ['Test Article', 'Content test', userId]
    );
    const articleId = insertResult.insertId;
    expect(articleId).toBeGreaterThan(0);

    // READ
    const [rows] = await db.execute('SELECT * FROM articles WHERE id = ?', [articleId]);
    expect(rows.length).toBe(1);
    expect(rows[0].title).toBe('Test Article');

    // UPDATE
    const [updateResult] = await db.execute('UPDATE articles SET title=? WHERE id=?', ['Updated Article', articleId]);
    expect(updateResult.affectedRows).toBe(1);

    // DELETE
    const [deleteResult] = await db.execute('DELETE FROM articles WHERE id=?', [articleId]);
    expect(deleteResult.affectedRows).toBe(1);
  });

  // --- Test 4: Admin flag
  test('Admin user a is_admin = true', async () => {
    const [adminUsers] = await db.execute('SELECT is_admin FROM users WHERE username = ?', ['admin']);
    expect(adminUsers.length).toBeGreaterThan(0);
    expect(adminUsers[0].is_admin).toBe(1); // true en MySQL
  });
 
});
