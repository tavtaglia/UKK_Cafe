'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class detail_transaksi extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      this.belongsTo(models.transaksi, {
        foreignKey: 'transaksiID',
        as: 'transaksi'
      });
    
      this.belongsTo(models.menu, {
        foreignKey: 'menuID',
        as: 'menu'
      });
    }    
  }
  detail_transaksi.init({
    detailID: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    transaksiID: DataTypes.INTEGER,
    menuID: DataTypes.INTEGER,
    qty: DataTypes.INTEGER,
    harga_beli: DataTypes.DOUBLE
  }, {
    sequelize,
    modelName: 'detail_transaksi',
  });
  return detail_transaksi;
};