const jwt  = require('jsonwebtoken');
const { User, Patient } = require('../models');
const { asyncHandler, fail, ok } = require('../utils/helpers');

const genToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

const userPayload = (u) => ({ id: u.id, name: u.name, email: u.email, role: u.role });

// POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password, role } = req.body;
  if (!name || !email || !password) return fail(res, 'Nama, email, dan password wajib diisi.');
  if (await User.findOne({ where: { email } })) return fail(res, 'Email sudah terdaftar.', 409);

  const user = await User.create({ name, email, password, role: role || 'patient' });
  if (user.role === 'patient') await Patient.create({ user_id: user.id });

  return ok(res, { token: genToken(user.id), user: userPayload(user) }, 'Registrasi berhasil.', 201);
});

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return fail(res, 'Email dan password wajib diisi.');

  const user = await User.findOne({ where: { email } });
  if (!user || !await user.comparePassword(password))
    return fail(res, 'Email atau password salah.', 401);

  return ok(res, { token: genToken(user.id), user: userPayload(user) }, 'Login berhasil.');
});

// GET /api/auth/me
const getMe = (req, res) => ok(res, req.user);

module.exports = { register, login, getMe };
