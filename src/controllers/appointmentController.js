const { Appointment, MedicalRecord, Patient, Doctor, User, sequelize } = require('../models');
const { asyncHandler, ok, fail, notFound } = require('../utils/helpers');

const APPT_INCLUDE = [
  { model: Patient, as: 'patient', include: [{ model: User, as: 'user', attributes: ['name', 'email'] }] },
  { model: Doctor,  as: 'doctor',  attributes: ['id', 'name', 'specialty'] },
  { model: MedicalRecord, as: 'medicalRecord' },
];

const MY_INCLUDE = [
  { model: Doctor,        as: 'doctor',        attributes: ['id', 'name', 'specialty'] },
  { model: MedicalRecord, as: 'medicalRecord' },
];

const VALID_STATUSES = ['pending', 'confirmed', 'completed', 'cancelled'];

// GET /api/appointments
const getAllAppointments = asyncHandler(async (_req, res) => {
  const appointments = await Appointment.findAll({ include: APPT_INCLUDE, order: [['date', 'DESC']] });
  return ok(res, appointments);
});

// GET /api/appointments/me  (pasien sendiri)
const getMyAppointments = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ where: { user_id: req.user.id } });
  if (!patient) return notFound(res, 'Data pasien tidak ditemukan.');
  const appointments = await Appointment.findAll({
    where:   { patient_id: patient.id },
    include: MY_INCLUDE,
    order:   [['date', 'DESC']],
  });
  return ok(res, appointments);
});

// GET /api/appointments/:id
const getAppointmentById = asyncHandler(async (req, res) => {
  const appt = await Appointment.findByPk(req.params.id, { include: APPT_INCLUDE });
  if (!appt) return notFound(res, 'Janji temu tidak ditemukan.');
  return ok(res, appt);
});

// POST /api/appointments
const createAppointment = asyncHandler(async (req, res) => {
  const { patient_id, doctor_id, date, notes } = req.body;
  if (!patient_id || !doctor_id || !date)
    return fail(res, 'patient_id, doctor_id, dan date wajib diisi.');

  const t = await sequelize.transaction();
  try {
    if (!await Patient.findByPk(patient_id, { transaction: t })) {
      await t.rollback(); return notFound(res, 'Pasien tidak ditemukan.');
    }
    if (!await Doctor.findByPk(doctor_id, { transaction: t })) {
      await t.rollback(); return notFound(res, 'Dokter tidak ditemukan.');
    }

    const appointment = await Appointment.create(
      { patient_id, doctor_id, date, notes, status: 'pending' }, { transaction: t }
    );
    const medicalRecord = await MedicalRecord.create(
      { patient_id, doctor_id, appointment_id: appointment.id, diagnosis: null, treatment: null },
      { transaction: t }
    );
    await t.commit();
    return ok(res, { appointment, medicalRecord }, 'Janji temu berhasil dibuat beserta rekam medis kosong.', 201);
  } catch (err) {
    await t.rollback(); throw err;
  }
});

// PUT /api/appointments/:id/status
const updateAppointmentStatus = asyncHandler(async (req, res) => {
  const { status, diagnosis, treatment } = req.body;
  if (!status || !VALID_STATUSES.includes(status))
    return fail(res, `Status harus salah satu dari: ${VALID_STATUSES.join(', ')}`);

  const t = await sequelize.transaction();
  try {
    const appt = await Appointment.findByPk(req.params.id, { transaction: t });
    if (!appt) { await t.rollback(); return notFound(res, 'Janji temu tidak ditemukan.'); }

    appt.status = status;
    await appt.save({ transaction: t });

    if (status === 'completed') {
      const rec = await MedicalRecord.findOne({ where: { appointment_id: appt.id }, transaction: t });
      if (rec) {
        if (diagnosis !== undefined) rec.diagnosis = diagnosis;
        if (treatment !== undefined) rec.treatment = treatment;
        await rec.save({ transaction: t });
      }
    }
    await t.commit();
    return ok(res, appt, 'Status janji temu berhasil diperbarui.');
  } catch (err) {
    await t.rollback(); throw err;
  }
});

// DELETE /api/appointments/:id
const deleteAppointment = asyncHandler(async (req, res) => {
  const t = await sequelize.transaction();
  try {
    const appt = await Appointment.findByPk(req.params.id, { transaction: t });
    if (!appt) { await t.rollback(); return notFound(res, 'Janji temu tidak ditemukan.'); }

    await MedicalRecord.destroy({ where: { appointment_id: appt.id }, transaction: t });
    await appt.destroy({ transaction: t });
    await t.commit();
    return ok(res, null, 'Janji temu berhasil dihapus.');
  } catch (err) {
    await t.rollback(); throw err;
  }
});

module.exports = { getAllAppointments, getMyAppointments, getAppointmentById, createAppointment, updateAppointmentStatus, deleteAppointment };
