'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up (queryInterface, Sequelize) {
    return queryInterface.bulkInsert('users', [
      {
        username: 'siswa_user',
        passsword: 'hashed_password', // Gunakan bcrypt untuk hash password sebelum memasukkan data.
        role: 'siswa',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        username: 'admin_stan_user',
        passsword: 'hashed_password',
        role: 'admin_stan',
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ]);
  },
  async down (queryInterface, Sequelize) {
    return queryInterface.bulkDelete('users', null, {});
  },
};
