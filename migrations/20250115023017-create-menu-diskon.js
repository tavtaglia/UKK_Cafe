'use strict';
/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface, Sequelize) {
    await queryInterface.createTable('menu_diskons', {
      mdiskonID: {
        allowNull: false,
        autoIncrement: true,
        primaryKey: true,
        type: Sequelize.INTEGER
      },
      menuID: {
        type: Sequelize.INTEGER,
        references: {
          model: 'menus',
          key:'menuID'
        },
      },
      diskonID: {
        type: Sequelize.INTEGER,
        references: {
          model: 'diskons',
          key:'diskonID'
        },
      },
      createdAt: {
        allowNull: false,
        type: Sequelize.DATE
      },
      updatedAt: {
        allowNull: false,
        type: Sequelize.DATE
      }
    });
  },
  async down(queryInterface, Sequelize) {
    await queryInterface.dropTable('menu_diskons');
  }
};