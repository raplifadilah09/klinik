'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('appointments', {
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
      date: {
        type:      Sequelize.DATE,
        allowNull: false,
      },
      status: {
        type:         Sequelize.ENUM('pending', 'confirmed', 'completed', 'cancelled'),
        allowNull:    false,
        defaultValue: 'pending',
      },
      notes: {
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
    await queryInterface.dropTable('appointments');
  },
};
