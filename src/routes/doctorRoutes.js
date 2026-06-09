const express = require('express');
const router  = express.Router();
const {
  getAllDoctors, getDoctorById,
  createDoctor, updateDoctor, deleteDoctor,
} = require('../controllers/doctorController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ── Publik (pasien juga butuh lihat daftar dokter) ──────────
router.get('/',    getAllDoctors);
router.get('/:id', getDoctorById);

// ── Admin only ──────────────────────────────────────────────
router.post  ('/',    authenticate, authorize('admin'), upload.single('photo'), createDoctor);
router.put   ('/:id', authenticate, authorize('admin'), upload.single('photo'), updateDoctor);
router.delete('/:id', authenticate, authorize('admin'), deleteDoctor);

module.exports = router;
