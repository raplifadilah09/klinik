require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const { sequelize, User, Patient, Doctor, Appointment, MedicalRecord } = require('../models');

const seed = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Koneksi database berhasil.');

    await sequelize.sync({ force: true });
    console.log('✅ Tabel berhasil dibuat ulang.');

    // Buat users — biarkan model hook yang hash password
    const admin = await User.create({
      name: 'Admin Klinik',
      email: 'admin@klinik.com',
      password: 'admin123',
      role: 'admin',
    });

    const user1 = await User.create({
      name: 'Budi Santoso',
      email: 'budi@email.com',
      password: 'patient123',
      role: 'patient',
    });

    const user2 = await User.create({
      name: 'Siti Rahayu',
      email: 'siti@email.com',
      password: 'patient123',
      role: 'patient',
    });

    const user3 = await User.create({
      name: 'Ahmad Fauzi',
      email: 'ahmad@email.com',
      password: 'patient123',
      role: 'patient',
    });

    console.log('✅ Users berhasil dibuat.');

    // Buat patients
    const patient1 = await Patient.create({
      user_id: user1.id,
      dob: '1990-05-15',
      address: 'Jl. Merdeka No. 10, Jakarta',
      phone: '081234567890',
    });

    const patient2 = await Patient.create({
      user_id: user2.id,
      dob: '1985-08-22',
      address: 'Jl. Sudirman No. 25, Bandung',
      phone: '082345678901',
    });

    const patient3 = await Patient.create({
      user_id: user3.id,
      dob: '1995-12-10',
      address: 'Jl. Gatot Subroto No. 5, Surabaya',
      phone: '083456789012',
    });

    console.log('✅ Patients berhasil dibuat.');

    // Buat doctors
    const doctor1 = await Doctor.create({
      name: 'dr. Andi Wijaya, Sp.PD',
      specialty: 'Penyakit Dalam',
      phone: '021-1234567',
    });

    const doctor2 = await Doctor.create({
      name: 'dr. Dewi Kusuma, Sp.A',
      specialty: 'Anak',
      phone: '021-2345678',
    });

    const doctor3 = await Doctor.create({
      name: 'dr. Rudi Hartono',
      specialty: 'Umum',
      phone: '021-3456789',
    });

    const doctor4 = await Doctor.create({
      name: 'drg. Maya Sari',
      specialty: 'Gigi',
      phone: '021-4567890',
    });

    console.log('✅ Doctors berhasil dibuat.');

    // Buat appointments dengan transaction
    const t = await sequelize.transaction();
    try {
      const appt1 = await Appointment.create({
        patient_id: patient1.id,
        doctor_id: doctor1.id,
        date: new Date('2026-06-05 09:00:00'),
        status: 'completed',
        notes: 'Keluhan demam dan batuk',
      }, { transaction: t });

      await MedicalRecord.create({
        patient_id: patient1.id,
        doctor_id: doctor1.id,
        appointment_id: appt1.id,
        diagnosis: 'Infeksi saluran pernapasan atas',
        treatment: 'Amoxicillin 500mg 3x1, Paracetamol 500mg 3x1',
      }, { transaction: t });

      const appt2 = await Appointment.create({
        patient_id: patient2.id,
        doctor_id: doctor2.id,
        date: new Date('2026-06-06 10:00:00'),
        status: 'confirmed',
        notes: 'Kontrol rutin anak',
      }, { transaction: t });

      await MedicalRecord.create({
        patient_id: patient2.id,
        doctor_id: doctor2.id,
        appointment_id: appt2.id,
        diagnosis: null,
        treatment: null,
      }, { transaction: t });

      const appt3 = await Appointment.create({
        patient_id: patient3.id,
        doctor_id: doctor3.id,
        date: new Date('2026-06-07 11:00:00'),
        status: 'pending',
        notes: 'Sakit kepala dan pusing',
      }, { transaction: t });

      await MedicalRecord.create({
        patient_id: patient3.id,
        doctor_id: doctor3.id,
        appointment_id: appt3.id,
        diagnosis: null,
        treatment: null,
      }, { transaction: t });

      const appt4 = await Appointment.create({
        patient_id: patient1.id,
        doctor_id: doctor4.id,
        date: new Date('2026-06-08 14:00:00'),
        status: 'pending',
        notes: 'Sakit gigi geraham',
      }, { transaction: t });

      await MedicalRecord.create({
        patient_id: patient1.id,
        doctor_id: doctor4.id,
        appointment_id: appt4.id,
        diagnosis: null,
        treatment: null,
      }, { transaction: t });

      const appt5 = await Appointment.create({
        patient_id: patient2.id,
        doctor_id: doctor1.id,
        date: new Date('2026-06-03 08:00:00'),
        status: 'completed',
        notes: 'Cek tekanan darah',
      }, { transaction: t });

      await MedicalRecord.create({
        patient_id: patient2.id,
        doctor_id: doctor1.id,
        appointment_id: appt5.id,
        diagnosis: 'Hipertensi ringan',
        treatment: 'Amlodipine 5mg 1x1, diet rendah garam',
      }, { transaction: t });

      await t.commit();
      console.log('✅ Appointments dan MedicalRecords berhasil dibuat.');
    } catch (err) {
      await t.rollback();
      throw err;
    }

    console.log('\n🎉 Seeding selesai!');
    console.log('📧 Admin login: admin@klinik.com / admin123');
    console.log('📧 Pasien login: budi@email.com / patient123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Seeding gagal:', error);
    process.exit(1);
  }
};

seed();
