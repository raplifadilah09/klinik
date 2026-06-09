const { MedicalRecord, Patient, Doctor, Appointment } = require('../models');
const { asyncHandler, ok, notFound } = require('../utils/helpers');

// GET /api/medical-records/me
const getMyMedicalRecords = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ where: { user_id: req.user.id } });
  if (!patient) return notFound(res, 'Data pasien tidak ditemukan.');

  const records = await MedicalRecord.findAll({
    where: { patient_id: patient.id },
    include: [
      { model: Doctor,      as: 'doctor',      attributes: ['id', 'name', 'specialty'] },
      { model: Appointment, as: 'appointment', attributes: ['id', 'date', 'notes', 'status'] },
    ],
    order: [['createdAt', 'DESC']],
  });

  return ok(res, records);
});

module.exports = { getMyMedicalRecords };
