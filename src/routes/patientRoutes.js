const express = require('express');
const router  = express.Router();
const {
  getAllPatients, getMyProfile, updateMyProfile,
  changeMyPassword, uploadMyPhoto,
  createPatient, updatePatient, deletePatient,
} = require('../controllers/patientController');
const { authenticate, authorize } = require('../middleware/auth');
const upload = require('../middleware/upload');

// ── Pasien (token sendiri) ──────────────────────────────────
router.get ('/me',          authenticate,                         getMyProfile);
router.put ('/me',          authenticate,                         updateMyProfile);
router.put ('/me/password', authenticate,                         changeMyPassword);
router.post('/me/photo',    authenticate, upload.single('photo'), uploadMyPhoto);

// ── Admin only ──────────────────────────────────────────────
router.get   ('/',    authenticate, authorize('admin'), getAllPatients);
router.post  ('/',    authenticate, authorize('admin'), upload.single('photo'), createPatient);
router.put   ('/:id', authenticate, authorize('admin'), upload.single('photo'), updatePatient);
router.delete('/:id', authenticate, authorize('admin'), deletePatient);

module.exports = router;
