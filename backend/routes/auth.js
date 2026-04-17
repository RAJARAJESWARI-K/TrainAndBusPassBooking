const express = require('express');
const router = express.Router();
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const getDb = require('../db');

// Register User
router.post('/register', async (req, res) => {
  const { name, email, registerNumber, password, role } = req.body;
  try {
    const db = await getDb();
    const hashedPassword = await bcrypt.hash(password, 10);
    const userRole = role === 'admin' ? 'admin' : 'student';

    const result = await db.run(
      'INSERT INTO users (name, email, register_number, password, role) VALUES (?, ?, ?, ?, ?)',
      [name, email, registerNumber, hashedPassword, userRole]
    );

    res.status(201).json({ message: 'User registered successfully', userId: result.lastID });
  } catch (error) {
    if (error.message.includes('UNIQUE constraint failed')) {
      return res.status(400).json({ message: 'User already exists' });
    }
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

// Login User
router.post('/login', async (req, res) => {
  const { loginId, password, role } = req.body;
  try {
    const db = await getDb();
    const user = await db.get(
      'SELECT * FROM users WHERE (email = ? OR register_number = ?) AND role = ?',
      [loginId, loginId, role]
    );

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials or role' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, name: user.name, registerNumber: user.register_number },
      process.env.JWT_SECRET || 'supersecret',
      { expiresIn: '1d' }
    );

    res.json({ token, user: { id: user.id, name: user.name, role: user.role, registerNumber: user.register_number } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
