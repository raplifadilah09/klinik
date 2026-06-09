const { Testimoni, User } = require('../models');
const { asyncHandler, ok, fail, notFound } = require('../utils/helpers');

// GET /api/testimonis
const getAllTestimoni = asyncHandler(async (_req, res) => {
  const data = await Testimoni.findAll({
    include: [{ model: User, as: 'user', attributes: ['id', 'name'] }],
    order: [['createdAt', 'DESC']],
  });
  return ok(res, data);
});

// POST /api/testimonis
const createTestimoni = asyncHandler(async (req, res) => {
  const { rating, comment } = req.body;
  if (!comment) return fail(res, 'Komentar wajib diisi.');
  const t = await Testimoni.create({
    user_id: req.user.id,
    name:    req.user.name,
    rating:  parseInt(rating) || 5,
    comment,
    photo:   req.file?.filename ?? null,
  });
  return ok(res, t, 'Testimoni berhasil dikirim.', 201);
});

// DELETE /api/testimonis/:id
const deleteTestimoni = asyncHandler(async (req, res) => {
  const t = await Testimoni.findByPk(req.params.id);
  if (!t) return notFound(res, 'Testimoni tidak ditemukan.');
  if (t.user_id !== req.user.id) return fail(res, 'Tidak diizinkan.', 403);
  await t.destroy();
  return ok(res, null, 'Testimoni dihapus.');
});

module.exports = { getAllTestimoni, createTestimoni, deleteTestimoni };
