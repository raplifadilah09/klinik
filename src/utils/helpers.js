const path = require('path');
const fs   = require('fs');

/**
 * Wrapper async handler — otomatis tangkap error dan kirim 500.
 * Menghilangkan try/catch berulang di setiap controller.
 */
const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch((err) => {
    console.error(err.message);
    res.status(500).json({ success: false, message: err.message || 'Terjadi kesalahan server.' });
  });

/**
 * Hapus file foto lama dari folder uploads jika ada.
 */
const deletePhoto = (filename) => {
  if (!filename) return;
  const filePath = path.join(__dirname, '../../uploads', filename);
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
};

/**
 * Response helper singkat.
 */
const ok      = (res, data, message, status = 200) =>
  res.status(status).json({ success: true, message, data });

const fail    = (res, message, status = 400) =>
  res.status(status).json({ success: false, message });

const notFound = (res, message = 'Data tidak ditemukan.') =>
  res.status(404).json({ success: false, message });

module.exports = { asyncHandler, deletePhoto, ok, fail, notFound };
