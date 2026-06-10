const sequelize  = require('../config/database');
const User         = require('./user');
const Patient      = require('./patient');
const Doctor       = require('./doctor');
const Appointment  = require('./appointment');
const MedicalRecord = require('./medicalRecord');
const Testimoni    = require('./testimoni');

User.hasOne(Patient, { foreignKey: 'user_id', as: 'patient' });
Patient.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

Patient.hasMany(Appointment, { foreignKey: 'patient_id', as: 'appointments' });
Appointment.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });

Doctor.hasMany(Appointment, { foreignKey: 'doctor_id', as: 'appointments' });
Appointment.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });

Patient.hasMany(MedicalRecord, { foreignKey: 'patient_id', as: 'medicalRecords' });
MedicalRecord.belongsTo(Patient, { foreignKey: 'patient_id', as: 'patient' });

Doctor.hasMany(MedicalRecord, { foreignKey: 'doctor_id', as: 'medicalRecords' });
MedicalRecord.belongsTo(Doctor, { foreignKey: 'doctor_id', as: 'doctor' });

Appointment.hasOne(MedicalRecord, { foreignKey: 'appointment_id', as: 'medicalRecord' });
MedicalRecord.belongsTo(Appointment, { foreignKey: 'appointment_id', as: 'appointment' });

User.hasMany(Testimoni, { foreignKey: 'user_id', as: 'testimonis' });
Testimoni.belongsTo(User, { foreignKey: 'user_id', as: 'user' });

module.exports = { sequelize, User, Patient, Doctor, Appointment, MedicalRecord, Testimoni };
