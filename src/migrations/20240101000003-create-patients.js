'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('patients', {
      id: {
        type:          Sequelize.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
        allowNull:     false,
      },
      user_id: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        unique:     true,
        references: { model: 'users', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'CASCADE',
      },
      dob: {
        type:      Sequelize.DATEONLY,
        allowNull: true,
      },
      address: {
        type:      Sequelize.TEXT,
        allowNull: true,
      },
      phone: {
        type:      Sequelize.STRING(20),
        allowNull: true,
      },
      photo: {
        type:      Sequelize.STRING(255),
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
    await queryInterface.dropTable('patients');
  },
};
