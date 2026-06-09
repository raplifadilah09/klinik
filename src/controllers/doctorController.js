const { Doctor } = require('../models');
const { asyncHandler, deletePhoto, ok, fail, notFound } = require('../utils/helpers');

// GET /api/doctors
const getAllDoctors = asyncHandler(async (req, res) => {
  const doctors = await Doctor.findAll({ order: [['name', 'ASC']] });
  return ok(res, doctors);
});

// GET /api/doctors/:id
const getDoctorById = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByPk(req.params.id);
  if (!doctor) return notFound(res, 'Dokter tidak ditemukan.');
  return ok(res, doctor);
});

// POST /api/doctors
const createDoctor = asyncHandler(async (req, res) => {
  const { name, specialty, phone } = req.body;
  if (!name || !specialty) return fail(res, 'Nama dan spesialisasi wajib diisi.');
  const doctor = await Doctor.create({ name, specialty, phone, photo: req.file?.filename ?? null });
  return ok(res, doctor, 'Data dokter berhasil dibuat.', 201);
});

// PUT /api/doctors/:id
const updateDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByPk(req.params.id);
  if (!doctor) return notFound(res, 'Dokter tidak ditemukan.');

  if (req.file) { deletePhoto(doctor.photo); doctor.photo = req.file.filename; }

  const { name, specialty, phone } = req.body;
  if (name      !== undefined) doctor.name      = name;
  if (specialty !== undefined) doctor.specialty = specialty;
  if (phone     !== undefined) doctor.phone     = phone;

  await doctor.save();
  return ok(res, doctor, 'Data dokter berhasil diperbarui.');
});

// DELETE /api/doctors/:id
const deleteDoctor = asyncHandler(async (req, res) => {
  const doctor = await Doctor.findByPk(req.params.id);
  if (!doctor) return notFound(res, 'Dokter tidak ditemukan.');
  deletePhoto(doctor.photo);
  await doctor.destroy();
  return ok(res, null, 'Data dokter berhasil dihapus.');
});

module.exports = { getAllDoctors, getDoctorById, createDoctor, updateDoctor, deleteDoctor };
