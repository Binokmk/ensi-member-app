const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// List members
app.get('/api/members', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM members ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Create member
app.post('/api/members', async (req, res) => {
  const { first_name, last_name, email } = req.body;
  if (!first_name || !last_name) {
    return res.status(400).json({ error: 'first_name and last_name are required' });
  }
  if (email && !/^\S+@\S+\.\S+$/.test(email)) {
    return res.status(400).json({ error: 'Invalid email format' });
  }
  try {
    const result = await db.query(
      'INSERT INTO members (first_name, last_name, email) VALUES ($1, $2, $3) RETURNING *',
      [first_name.trim(), last_name.trim(), email || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Add cotisation for a member
app.post('/api/members/:id/cotisations', async (req, res) => {
  const memberId = req.params.id;
  const { amount, nature, date } = req.body;
  if (!amount || isNaN(parseFloat(amount))) return res.status(400).json({ error: 'amount is required and must be numeric' });
  if (!nature || typeof nature !== 'string') return res.status(400).json({ error: 'nature is required' });
  if (!date || isNaN(Date.parse(date))) return res.status(400).json({ error: 'date is required and must be a valid date' });
  try {
    const result = await db.query(
      'INSERT INTO cotisations (member_id, amount, nature, date) VALUES ($1, $2, $3, $4) RETURNING *',
      [memberId, parseFloat(amount), nature.trim(), date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// List cotisations (optionally by member)
app.get('/api/cotisations', async (req, res) => {
  const { member_id, page = 1, limit = 20 } = req.query;
  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(100, parseInt(limit, 10) || 20);
  const offset = (pageNum - 1) * limitNum;
  try {
    let result, countRes;
    if (member_id) {
      result = await db.query('SELECT * FROM cotisations WHERE member_id=$1 ORDER BY id LIMIT $2 OFFSET $3', [member_id, limitNum, offset]);
      countRes = await db.query('SELECT count(*) FROM cotisations WHERE member_id=$1', [member_id]);
    } else {
      result = await db.query('SELECT * FROM cotisations ORDER BY id LIMIT $1 OFFSET $2', [limitNum, offset]);
      countRes = await db.query('SELECT count(*) FROM cotisations');
    }
    const total = parseInt(countRes.rows[0].count, 10);
    res.json({ data: result.rows, page: pageNum, limit: limitNum, total });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

// Export cotisations as CSV
app.get('/api/cotisations/export', async (req, res) => {
  const { member_id } = req.query;
  try {
    let result;
    if (member_id) {
      result = await db.query('SELECT id, member_id, amount, nature, date, created_at FROM cotisations WHERE member_id=$1 ORDER BY id', [member_id]);
    } else {
      result = await db.query('SELECT id, member_id, amount, nature, date, created_at FROM cotisations ORDER BY id');
    }
    const rows = result.rows;
    const header = ['id','member_id','amount','nature','date','created_at'];
    const csv = [header.join(',')].concat(rows.map(r => header.map(h => (`"${String(r[h] ?? '')}"`)).join(','))).join('\n');
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="cotisations.csv"');
    res.send(csv);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
