const express = require('express');
const router = express.Router();
const { Testimoni } = require('../models');
const { authenticate } = require('../middleware/auth');
const upload = require('../middleware/upload');

// GET semua testimoni (publik) — sertakan data user
router.get('/', async (req, res) => {
  try {
    const { User } = require('../models');
    const data = await Testimoni.findAll({
      include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
      order: [['createdAt', 'DESC']],
    });
    return res.json({ success: true, data });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
});

// POST buat testimoni (butuh login)
router.post('/', authenticate, upload.single('photo'), async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!comment) return res.status(400).json({ success: false, message: 'Komentar wajib diisi.' });
    const t = await Testimoni.create({
      user_id: req.user.id,
      name: req.user.name,
      rating: parseInt(rating) || 5,
      comment,
      photo: req.file ? req.file.filename : null,
    });
    return res.status(201).json({ success: true, message: 'Testimoni berhasil dikirim.', data: t });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
});

// DELETE testimoni milik sendiri
router.delete('/:id', authenticate, async (req, res) => {
  try {
    const t = await Testimoni.findByPk(req.params.id);
    if (!t) return res.status(404).json({ success: false, message: 'Testimoni tidak ditemukan.' });
    if (t.user_id !== req.user.id) return res.status(403).json({ success: false, message: 'Tidak diizinkan.' });
    await t.destroy();
    return res.json({ success: true, message: 'Testimoni dihapus.' });
  } catch (e) {
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
});

module.exports = router;
