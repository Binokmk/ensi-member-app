const { Pool } = require('pg');

// Use DATABASE_URL if available (e.g., Heroku), otherwise use individual PG_* env vars
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

module.exports = {
  query: (text, params) => pool.query(text, params),
  pool,
};
