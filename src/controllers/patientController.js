const { Patient, User } = require('../models');
const { asyncHandler, deletePhoto, ok, fail, notFound } = require('../utils/helpers');

const USER_ATTRS = ['id', 'name', 'email', 'role'];
const withUser   = [{ model: User, as: 'user', attributes: USER_ATTRS }];

// GET /api/patients
const getAllPatients = asyncHandler(async (_req, res) => {
  const patients = await Patient.findAll({ include: withUser, order: [['createdAt', 'DESC']] });
  return ok(res, patients);
});

// GET /api/patients/me
const getMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ where: { user_id: req.user.id }, include: withUser });
  if (!patient) return notFound(res, 'Data pasien tidak ditemukan.');
  return ok(res, patient);
});

// PUT /api/patients/me
const updateMyProfile = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ where: { user_id: req.user.id } });
  if (!patient) return notFound(res, 'Data pasien tidak ditemukan.');

  const { dob, address, phone, name } = req.body;
  if (dob     !== undefined) patient.dob     = dob     || null;
  if (address !== undefined) patient.address = address || null;
  if (phone   !== undefined) patient.phone   = phone   || null;
  await patient.save();

  if (name?.trim()) await User.update({ name: name.trim() }, { where: { id: req.user.id } });

  const updated = await Patient.findOne({ where: { user_id: req.user.id }, include: withUser });
  return ok(res, updated, 'Profil berhasil diperbarui.');
});

// PUT /api/patients/me/password
const changeMyPassword = asyncHandler(async (req, res) => {
  const { oldPassword, newPassword } = req.body;
  if (!oldPassword || !newPassword)  return fail(res, 'Password lama dan baru wajib diisi.');
  if (newPassword.length < 6)        return fail(res, 'Password baru minimal 6 karakter.');

  const user = await User.findByPk(req.user.id);
  if (!await user.comparePassword(oldPassword)) return fail(res, 'Password lama tidak sesuai.');

  user.password = newPassword;
  await user.save();
  return ok(res, null, 'Password berhasil diubah.');
});

// POST /api/patients/me/photo
const uploadMyPhoto = asyncHandler(async (req, res) => {
  const patient = await Patient.findOne({ where: { user_id: req.user.id } });
  if (!patient)   return notFound(res, 'Data pasien tidak ditemukan.');
  if (!req.file)  return fail(res, 'File foto wajib diupload.');

  deletePhoto(patient.photo);
  patient.photo = req.file.filename;
  await patient.save();
  return ok(res, { photo: patient.photo }, 'Foto profil berhasil diupload.');
});

// POST /api/patients (admin)
const createPatient = asyncHandler(async (req, res) => {
  const { user_id, dob, address, phone } = req.body;
  if (!user_id) return fail(res, 'user_id wajib diisi.');

  if (!await User.findByPk(user_id))               return notFound(res, 'User tidak ditemukan.');
  if (await Patient.findOne({ where: { user_id } }))
    return fail(res, 'Data pasien untuk user ini sudah ada.', 409);

  const patient = await Patient.create({ user_id, dob, address, phone, photo: req.file?.filename ?? null });
  return ok(res, patient, 'Data pasien berhasil dibuat.', 201);
});

// PUT /api/patients/:id (admin)
const updatePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByPk(req.params.id);
  if (!patient) return notFound(res, 'Pasien tidak ditemukan.');

  if (req.file) { deletePhoto(patient.photo); patient.photo = req.file.filename; }

  const { dob, address, phone } = req.body;
  if (dob     !== undefined) patient.dob     = dob;
  if (address !== undefined) patient.address = address;
  if (phone   !== undefined) patient.phone   = phone;
  await patient.save();
  return ok(res, patient, 'Data pasien berhasil diperbarui.');
});

// DELETE /api/patients/:id (admin)
const deletePatient = asyncHandler(async (req, res) => {
  const patient = await Patient.findByPk(req.params.id);
  if (!patient) return notFound(res, 'Pasien tidak ditemukan.');
  deletePhoto(patient.photo);
  await patient.destroy();
  return ok(res, null, 'Data pasien berhasil dihapus.');
});

module.exports = {
  getAllPatients, getMyProfile, updateMyProfile,
  changeMyPassword, uploadMyPhoto,
  createPatient, updatePatient, deletePatient,
};
