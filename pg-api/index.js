require('dotenv').config();
const express = require('express');
const pool = require('./db');

const app = express();
app.use(express.json());


app.get('/', (req, res) => {
  res.send('API is running on Cloud Run 🚀');
});

app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});


app.get('/users', async (req, res) => {
  try {
    const data = await pool.query('SELECT * FROM users');
    res.json(data.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});


app.post('/users', async (req, res) => {
  try {
    const { name, email, age } = req.body;

    const data = await pool.query(
      'INSERT INTO users (name,email,age) VALUES ($1,$2,$3) RETURNING *',
      [name, email, age]
    );

    res.json(data.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});


app.put('/users/:id', async (req, res) => {
  try {
    const { name, email, age } = req.body;

    const data = await pool.query(
      'UPDATE users SET name=$1,email=$2,age=$3 WHERE id=$4 RETURNING *',
      [name, email, age, req.params.id]
    );

    res.json(data.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});


app.delete('/users/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM users WHERE id=$1', [req.params.id]);
    res.json({ message: 'deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'DB error' });
  }
});


const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
