'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class transaksi extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.siswa,{foreignKey:'siswaID'});
      this.belongsTo(models.stan,{foreignKey:'stanID'});
      this.hasMany(models.detail_transaksi, {
        foreignKey: 'transaksiID',
        as: 'detail_transaksis'
      });
    }    
  }
  transaksi.init({
    transaksiID: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    tanggal: DataTypes.DATE,
    stanID: DataTypes.INTEGER,
    siswaID: DataTypes.INTEGER,
    status: DataTypes.ENUM('belum dikonfirmasi','dimasak','diantar','sampai')
  }, {
    sequelize,
    modelName: 'transaksi',
  });
  return transaksi;
};