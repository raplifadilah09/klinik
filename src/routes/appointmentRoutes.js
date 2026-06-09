const { Router } = require('express');
const {
  getAllAppointments, getMyAppointments, getAppointmentById,
  createAppointment, updateAppointmentStatus, deleteAppointment,
} = require('../controllers/appointmentController');
const { authenticate, authorize } = require('../middleware/auth');

const router = Router();

router.get('/me',        authenticate,                   getMyAppointments);
router.post('/',         authenticate,                   createAppointment);
router.put('/:id/status',authenticate,                   updateAppointmentStatus);
router.get('/',          authenticate, authorize('admin'), getAllAppointments);
router.get('/:id',       authenticate, authorize('admin'), getAppointmentById);
router.delete('/:id',    authenticate, authorize('admin'), deleteAppointment);

module.exports = router;
