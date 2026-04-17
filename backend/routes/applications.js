const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const getDb = require('../db');

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'uploads/');
  },
  filename: function (req, file, cb) {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage: storage });

router.post('/apply', upload.array('documents', 2), async (req, res) => {
  const { userId, passType, duration, fromStation, toStation, address, isRenewal } = req.body;
  const files = req.files;

  try {
    const db = await getDb();
    const documentsPaths = files ? files.map(file => file.path).join(',') : '';

    const result = await db.run(
      'INSERT INTO applications (user_id, pass_type, duration, from_station, to_station, address, is_renewal, documents, status) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [userId, passType, duration, fromStation, toStation, address, isRenewal === 'true' ? 1 : 0, documentsPaths, 'Pending']
    );

    res.status(201).json({ message: 'Application submitted', applicationId: result.lastID });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/status/:userId', async (req, res) => {
  try {
    const db = await getDb();
    const application = await db.get(
      'SELECT * FROM applications WHERE user_id = ? ORDER BY created_at DESC LIMIT 1',
      [req.params.userId]
    );

    if (!application) return res.status(404).json({ message: 'No applications found' });
    res.json(application);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/all', async (req, res) => {
  try {
    const db = await getDb();
    const applications = await db.all(
      `SELECT a.*, u.name, u.register_number 
       FROM applications a 
       JOIN users u ON a.user_id = u.id 
       ORDER BY a.created_at DESC`
    );
    res.json(applications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/update-status/:id', async (req, res) => {
    const { status } = req.body;
    try {
      const db = await getDb();
      await db.run(
        "UPDATE applications SET status = ?, updated_at = datetime('now') WHERE id = ?",
        [status, req.params.id]
      );
      res.json({ message: 'Status updated' });
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
});

router.get('/pass/:userId', async (req, res) => {
    try {
      const db = await getDb();
      const application = await db.get(
        `SELECT a.*, u.name, u.register_number 
         FROM applications a 
         JOIN users u ON a.user_id = u.id 
         WHERE a.user_id = ? AND a.status = 'Approved' 
         ORDER BY a.created_at DESC LIMIT 1`,
        [req.params.userId]
      );
  
      if (!application) return res.status(404).json({ message: 'No approved passes found' });
  
      res.json(application);
    } catch (error) {
      console.error(error);
      res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
