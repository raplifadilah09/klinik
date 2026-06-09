'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('medical_records', {
      id: {
        type:          Sequelize.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
        allowNull:     false,
      },
      patient_id: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'patients', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'CASCADE',
      },
      doctor_id: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'doctors', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'CASCADE',
      },
      appointment_id: {
        type:       Sequelize.INTEGER,
        allowNull:  true,
        references: { model: 'appointments', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'SET NULL',
      },
      diagnosis: {
        type:      Sequelize.TEXT,
        allowNull: true,
      },
      treatment: {
        type:      Sequelize.TEXT,
        allowNull: true,
      },
      createdAt: {
        type:      Sequelize.DATE,
        allowNull: false,
      },
      updatedAt: {
        type:      Sequelize.DATE,
        allowNull: false,
      },
    });
  },

  async down(queryInterface) {
    await queryInterface.dropTable('medical_records');
  },
};
