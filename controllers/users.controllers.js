const { request } = require("express");
const userModel = require(`../models/index`).users;
const Op = require(`sequelize`).Op;
const path = require(`path`);
const fs = require(`fs`);
const md5 = require("md5");

exports.addUsers = (req, res) => {
  if (!req.body.username || !req.body.passsword || !req.body.role) {
    return res.status(400).json({
      success: false,
      message: "All fields are required!",
    });
  }
  let newUsers = {
    username: req.body.username,
    passsword: md5(req.body.passsword),
    role: req.body.role,
  };
  userModel
    .create(newUsers)
    .then((result) => {
      return res.json({
        success: true,
        data: result,
        message: "New user has been inserted!",
      });
    })

    .catch((error) => {
      return res.json({
        success: false,
        message: error.message,
      });
    });
};

exports.updateUsers = (req, res) => {
  let dataUsers = {
    username: req.body.username,
    passsword: req.body.passsword,
    role: req.body.role,
  };
  let usersID = req.params.id;
  userModel
    .update(dataUsers, { where: { usersID: usersID } })
    .then((result) => {
      return res.json({
        success: true,
        data: dataUsers,
        message: "User's data has been updated",
      });
    })
    .catch((error) => {
      return res.json({
        success: false,
        message: error.message,
      });
    });
};

exports.findUsers = async (req, res) => {
  let keyword = req.params.key;
  let users = await userModel.findAll({
    where: {
      [Op.or]: [
        { usersID: { [Op.substring]: keyword } },
        { username: { [Op.substring]: keyword } },
      ],
    },
  });
  return res.json({
    success: true,
    data: users,
    message: "Users have been loaded",
  });
};

exports.deleteUsers = (req, res) => {
  let usersID = req.params.id;
  userModel
    .destroy({ where: { usersID: usersID } })
    .then((result) => {
      return res.json({
        success: true,
        message: `Data user has been deleted`,
      });
    })
    .catch((error) => {
      return res.json({
        success: false,
        message: error.message,
      });
    });
};

exports.getAllUsers = async (req, res) => {
  // let dataUsers = {
  //   username: req.body.username,
  //   passsword: req.body.passsword,
  //   role: req.body.role
  // }
  let users = await userModel.findAll();
  return res.json({
    success: true,
    data: users,
    message: `All users have been loaded`,
  });
};
