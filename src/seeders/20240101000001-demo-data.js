'use strict';

const bcrypt = require('bcryptjs');

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();

    // ── 1. USERS ─────────────────────────────────────────────
    await queryInterface.bulkInsert('users', [
      {
        name:      'Admin Klinik',
        email:     'admin@klinik.com',
        password:  await bcrypt.hash('admin123', 12),
        role:      'admin',
        createdAt: now,
        updatedAt: now,
      },
      {
        name:      'Budi Santoso',
        email:     'budi@email.com',
        password:  await bcrypt.hash('patient123', 12),
        role:      'patient',
        createdAt: now,
        updatedAt: now,
      },
      {
        name:      'Siti Rahayu',
        email:     'siti@email.com',
        password:  await bcrypt.hash('patient123', 12),
        role:      'patient',
        createdAt: now,
        updatedAt: now,
      },
      {
        name:      'Ahmad Fauzi',
        email:     'ahmad@email.com',
        password:  await bcrypt.hash('patient123', 12),
        role:      'patient',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    // Ambil ID users yang baru dibuat
    const [users] = await queryInterface.sequelize.query(
      `SELECT id, email FROM users WHERE email IN ('budi@email.com','siti@email.com','ahmad@email.com') ORDER BY id ASC`
    );
    const [u1, u2, u3] = users; // budi, siti, ahmad

    // ── 2. DOCTORS ───────────────────────────────────────────
    await queryInterface.bulkInsert('doctors', [
      { name: 'dr. Andi Wijaya, Sp.PD', specialty: 'Penyakit Dalam', phone: '021-1234567', photo: null, createdAt: now, updatedAt: now },
      { name: 'dr. Dewi Kusuma, Sp.A',  specialty: 'Anak',           phone: '021-2345678', photo: null, createdAt: now, updatedAt: now },
      { name: 'dr. Rudi Hartono',        specialty: 'Umum',           phone: '021-3456789', photo: null, createdAt: now, updatedAt: now },
      { name: 'drg. Maya Sari',          specialty: 'Gigi',           phone: '021-4567890', photo: null, createdAt: now, updatedAt: now },
    ]);

    const [doctors] = await queryInterface.sequelize.query(
      `SELECT id FROM doctors ORDER BY id ASC`
    );
    const [d1, d2, d3, d4] = doctors;

    // ── 3. PATIENTS ──────────────────────────────────────────
    await queryInterface.bulkInsert('patients', [
      { user_id: u1.id, dob: '1990-05-15', address: 'Jl. Merdeka No. 10, Jakarta', phone: '081234567890', photo: null, createdAt: now, updatedAt: now },
      { user_id: u2.id, dob: '1985-08-22', address: 'Jl. Sudirman No. 25, Bandung', phone: '082345678901', photo: null, createdAt: now, updatedAt: now },
      { user_id: u3.id, dob: '1995-12-10', address: 'Jl. Gatot Subroto No. 5, Surabaya', phone: '083456789012', photo: null, createdAt: now, updatedAt: now },
    ]);

    const [patients] = await queryInterface.sequelize.query(
      `SELECT id FROM patients ORDER BY id ASC`
    );
    const [p1, p2, p3] = patients;

    // ── 4. APPOINTMENTS ──────────────────────────────────────
    await queryInterface.bulkInsert('appointments', [
      { patient_id: p1.id, doctor_id: d1.id, date: new Date('2026-06-05 09:00:00'), status: 'completed', notes: 'Keluhan demam dan batuk',    createdAt: now, updatedAt: now },
      { patient_id: p2.id, doctor_id: d2.id, date: new Date('2026-06-06 10:00:00'), status: 'confirmed', notes: 'Kontrol rutin anak',          createdAt: now, updatedAt: now },
      { patient_id: p3.id, doctor_id: d3.id, date: new Date('2026-06-07 11:00:00'), status: 'pending',   notes: 'Sakit kepala dan pusing',     createdAt: now, updatedAt: now },
      { patient_id: p1.id, doctor_id: d4.id, date: new Date('2026-06-08 14:00:00'), status: 'pending',   notes: 'Sakit gigi geraham',          createdAt: now, updatedAt: now },
      { patient_id: p2.id, doctor_id: d1.id, date: new Date('2026-06-03 08:00:00'), status: 'completed', notes: 'Cek tekanan darah',           createdAt: now, updatedAt: now },
    ]);

    const [appointments] = await queryInterface.sequelize.query(
      `SELECT id, patient_id, doctor_id, status FROM appointments ORDER BY id ASC`
    );
    const [a1, a2, a3, a4, a5] = appointments;

    // ── 5. MEDICAL RECORDS ───────────────────────────────────
    await queryInterface.bulkInsert('medical_records', [
      { patient_id: a1.patient_id, doctor_id: a1.doctor_id, appointment_id: a1.id, diagnosis: 'Infeksi saluran pernapasan atas', treatment: 'Amoxicillin 500mg 3x1, Paracetamol 500mg 3x1', createdAt: now, updatedAt: now },
      { patient_id: a2.patient_id, doctor_id: a2.doctor_id, appointment_id: a2.id, diagnosis: null, treatment: null, createdAt: now, updatedAt: now },
      { patient_id: a3.patient_id, doctor_id: a3.doctor_id, appointment_id: a3.id, diagnosis: null, treatment: null, createdAt: now, updatedAt: now },
      { patient_id: a4.patient_id, doctor_id: a4.doctor_id, appointment_id: a4.id, diagnosis: null, treatment: null, createdAt: now, updatedAt: now },
      { patient_id: a5.patient_id, doctor_id: a5.doctor_id, appointment_id: a5.id, diagnosis: 'Hipertensi ringan', treatment: 'Amlodipine 5mg 1x1, diet rendah garam', createdAt: now, updatedAt: now },
    ]);
  },

  async down(queryInterface) {
    // Hapus dalam urutan terbalik (anak dulu, lalu induk)
    await queryInterface.bulkDelete('medical_records', null, {});
    await queryInterface.bulkDelete('appointments',    null, {});
    await queryInterface.bulkDelete('patients',        null, {});
    await queryInterface.bulkDelete('doctors',         null, {});
    await queryInterface.bulkDelete('users',           null, {});
  },
};
