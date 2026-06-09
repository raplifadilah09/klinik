const express = require('express');
const router = express.Router();
const { getMyMedicalRecords } = require('../controllers/medicalRecordController');
const { authenticate } = require('../middleware/auth');

router.get('/me', authenticate, getMyMedicalRecords);

module.exports = router;
