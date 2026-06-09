const ExcelJS = require('exceljs');
const { Appointment, Patient, Doctor, User, MedicalRecord } = require('../models');
const { sequelize } = require('../models');
const { QueryTypes } = require('sequelize');

// GET /api/reports/appointments/xlsx
const exportAppointmentsXlsx = async (req, res) => {
  try {
    const appointments = await Appointment.findAll({
      include: [
        {
          model: Patient,
          as: 'patient',
          include: [{ model: User, as: 'user', attributes: ['name', 'email'] }],
        },
        { model: Doctor, as: 'doctor', attributes: ['name', 'specialty'] },
        { model: MedicalRecord, as: 'medicalRecord' },
      ],
      order: [['date', 'DESC']],
    });

    const workbook = new ExcelJS.Workbook();
    workbook.creator = 'Sistem Klinik';
    workbook.created = new Date();

    const worksheet = workbook.addWorksheet('Laporan Janji Temu');

    // Header styling
    worksheet.columns = [
      { header: 'No', key: 'no', width: 5 },
      { header: 'Tanggal', key: 'date', width: 20 },
      { header: 'Nama Pasien', key: 'patient_name', width: 25 },
      { header: 'Email Pasien', key: 'patient_email', width: 30 },
      { header: 'Nama Dokter', key: 'doctor_name', width: 25 },
      { header: 'Spesialisasi', key: 'specialty', width: 20 },
      { header: 'Status', key: 'status', width: 15 },
      { header: 'Catatan', key: 'notes', width: 30 },
      { header: 'Diagnosis', key: 'diagnosis', width: 30 },
      { header: 'Pengobatan', key: 'treatment', width: 30 },
    ];

    // Style header row
    const headerRow = worksheet.getRow(1);
    headerRow.font = { bold: true, color: { argb: 'FFFFFFFF' } };
    headerRow.fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF2563EB' },
    };
    headerRow.alignment = { vertical: 'middle', horizontal: 'center' };
    headerRow.height = 25;

    // Isi data
    appointments.forEach((appt, index) => {
      const row = worksheet.addRow({
        no: index + 1,
        date: new Date(appt.date).toLocaleString('id-ID'),
        patient_name: appt.patient?.user?.name || '-',
        patient_email: appt.patient?.user?.email || '-',
        doctor_name: appt.doctor?.name || '-',
        specialty: appt.doctor?.specialty || '-',
        status: appt.status,
        notes: appt.notes || '-',
        diagnosis: appt.medicalRecord?.diagnosis || '-',
        treatment: appt.medicalRecord?.treatment || '-',
      });

      // Warna baris bergantian
      if (index % 2 === 0) {
        row.fill = {
          type: 'pattern',
          pattern: 'solid',
          fgColor: { argb: 'FFF0F9FF' },
        };
      }
    });

    // Border semua sel
    worksheet.eachRow((row) => {
      row.eachCell((cell) => {
        cell.border = {
          top: { style: 'thin' },
          left: { style: 'thin' },
          bottom: { style: 'thin' },
          right: { style: 'thin' },
        };
      });
    });

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
    res.setHeader('Content-Disposition', `attachment; filename=laporan-janji-temu-${Date.now()}.xlsx`);

    await workbook.xlsx.write(res);
    res.end();
  } catch (error) {
    console.error('Export XLSX error:', error);
    return res.status(500).json({ success: false, message: 'Gagal mengekspor data.' });
  }
};

// GET /api/charts/appointments-per-doctor
const getAppointmentsPerDoctor = async (req, res) => {
  try {
    const results = await sequelize.query(
      `SELECT 
        d.id,
        d.name AS doctor_name,
        d.specialty,
        COUNT(a.id) AS total_appointments,
        SUM(CASE WHEN a.status = 'completed' THEN 1 ELSE 0 END) AS completed,
        SUM(CASE WHEN a.status = 'pending' THEN 1 ELSE 0 END) AS pending,
        SUM(CASE WHEN a.status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled
      FROM doctors d
      LEFT JOIN appointments a ON d.id = a.doctor_id
      GROUP BY d.id, d.name, d.specialty
      ORDER BY total_appointments DESC`,
      { type: QueryTypes.SELECT }
    );

    return res.status(200).json({ success: true, data: results });
  } catch (error) {
    console.error('Chart data error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

// GET /api/charts/monthly-appointments
const getMonthlyAppointments = async (req, res) => {
  try {
    const results = await sequelize.query(
      `SELECT 
        DATE_FORMAT(date, '%Y-%m') AS month,
        COUNT(*) AS total
      FROM appointments
      WHERE date >= DATE_SUB(NOW(), INTERVAL 6 MONTH)
      GROUP BY DATE_FORMAT(date, '%Y-%m')
      ORDER BY month ASC`,
      { type: QueryTypes.SELECT }
    );

    return res.status(200).json({ success: true, data: results });
  } catch (error) {
    console.error('Monthly chart error:', error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan server.' });
  }
};

module.exports = { exportAppointmentsXlsx, getAppointmentsPerDoctor, getMonthlyAppointments };
