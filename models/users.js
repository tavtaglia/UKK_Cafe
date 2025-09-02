'use strict';
const {
  Model
} = require('sequelize');
module.exports = (sequelize, DataTypes) => {
  class users extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
      this.hasMany(models.siswa,{foreignKey:'usersID'});
      this.hasMany(models.stan,{foreignKey:'usersID'});
    }
  }
  users.init({
    usersID: {
      allowNull: false,
      autoIncrement: true,
      primaryKey: true,
      type: DataTypes.INTEGER
    },
    username: DataTypes.STRING,
    passsword: DataTypes.STRING,
    role: DataTypes.ENUM('siswa','admin_stan'),
  }, {
    sequelize,
    modelName: 'users',
  });
  return users;
};