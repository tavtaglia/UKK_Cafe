const { Sequelize } = require('sequelize');

// Konfigurasi koneksi
const sequelize = new Sequelize('escape_canteen', 'root', 'password', {
  host: '127.0.0.1', // atau 'localhost'
  dialect: 'mysql', // atau dialect sesuai database Anda (e.g., postgres, sqlite)
});

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Koneksi ke database berhasil.');
  } catch (error) {
    console.error('Tidak dapat terhubung ke database:', error);
  } finally {
    await sequelize.close();
  }
})();
