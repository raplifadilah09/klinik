const express = require('express');
const router = express.Router();
const {
  exportAppointmentsXlsx,
  getAppointmentsPerDoctor,
  getMonthlyAppointments,
} = require('../controllers/reportController');

router.get('/reports/appointments/xlsx', exportAppointmentsXlsx);
router.get('/charts/appointments-per-doctor', getAppointmentsPerDoctor);
router.get('/charts/monthly-appointments', getMonthlyAppointments);

module.exports = router;
