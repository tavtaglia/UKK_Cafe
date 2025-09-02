'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class stan extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.belongsTo(models.users,{foreignKey:'usersID'});
      this.hasMany(models.menu,{foreignKey:'stanID'});
      this.hasMany(models.diskon,{foreignKey:'stanID'});
      this.hasMany(models.transaksi,{foreignKey:'stanID'});
    }
  }
  stan.init({
    stanID: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    nama_stan: DataTypes.STRING,
    nama_pemilik: DataTypes.STRING,
    telp: DataTypes.STRING,
    usersID: DataTypes.INTEGER
  }, {
    sequelize,
    modelName: 'stan',
  });
  return stan;
};