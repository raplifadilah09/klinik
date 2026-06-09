const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const Testimoni = sequelize.define('Testimoni', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  user_id: { type: DataTypes.INTEGER, allowNull: false },
  name: { type: DataTypes.STRING(100), allowNull: false },
  rating: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 5 },
  comment: { type: DataTypes.TEXT, allowNull: false },
  photo: { type: DataTypes.STRING(255), allowNull: true },
}, { tableName: 'testimonis', timestamps: true });

module.exports = Testimoni;
