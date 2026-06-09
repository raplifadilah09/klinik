'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('testimonis', {
      id: {
        type:          Sequelize.INTEGER,
        primaryKey:    true,
        autoIncrement: true,
        allowNull:     false,
      },
      user_id: {
        type:       Sequelize.INTEGER,
        allowNull:  false,
        references: { model: 'users', key: 'id' },
        onUpdate:   'CASCADE',
        onDelete:   'CASCADE',
      },
      name: {
        type:      Sequelize.STRING(100),
        allowNull: false,
      },
      rating: {
        type:         Sequelize.INTEGER,
        allowNull:    false,
        defaultValue: 5,
      },
      comment: {
        type:      Sequelize.TEXT,
        allowNull: false,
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
    await queryInterface.dropTable('testimonis');
  },
};
