'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class menu extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.stan, {foreignKey:'stanID'});
      this.hasMany(models.menu_diskon,{foreignKey:'menuID'});
      this.hasMany(models.detail_transaksi,{foreignKey:'menuID'});
    }
  }
  menu.init({
    menuID: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    nama_makanan: DataTypes.STRING,
    harga: DataTypes.DOUBLE,
    jenis: DataTypes.ENUM('makanan','minuman'),
    foto: DataTypes.STRING,
    deskripsi: DataTypes.STRING,
    stanID: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'menu',
  });
  return menu;
};