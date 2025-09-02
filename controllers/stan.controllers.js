const { request } = require("express");
const userModel = require(`../models/index`).stan;
const stanModel = require("../models/stan");
const Op = require(`sequelize`).Op;

exports.register = (req, res) => {
  let newPemilik = {
    nama_stan: req.body.nama_stan,
    nama_pemilik: req.body.nama_pemilik,
    telp: req.body.telp,
    usersID: req.body.usersID,
  };
  console.log(req.body);
  console.log(req.file);
  console.log(newPemilik);
  userModel
    .create(newPemilik)
    .then((admin_stan) => {
      return res.json({
        success: true,
        data: admin_stan,
        message: "Registration success",
      });
    })
    .catch((error) => {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    });
};

exports.login = async (req, res) => {
  const { username, password, role } = req.body;

  if (!username || !password || !role) {
    return res.status(400).json({
      success: false,
      message: "Username, password, and role are required",
    });
  }

  try {
    const dataLogin = {
      username: username,
      passsword: md5(req.body.passsword), // `passsword` sesuai migration
      role: role,
    };

    const user = await userModel.findOne({ where: dataLogin });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Authentication failed. Invalid credentials.",
      });
    }

    const token = jwt.sign(
      { id: user.usersID, username: user.username, role: user.role },
      secret,
      { expiresIn: "24h" }
    );

    return res.json({
      success: true,
      logged: true,
      message: "Authentication successful",
      token: token,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateStan = async (req, res) => {
  try {
    const stanID = req.params.id; // stanID dari parameter URL
    let dataStan = {
      nama_stan: req.body.nama_stan,
      nama_pemilik: req.body.nama_pemilik,
      telp: req.body.telp,
      usersID: req.body.usersID,
    };

    const [updated] = await userModel.update(dataStan, {
      where: { stanID: stanID },
    });

    if (updated === 0) {
      return res.status(404).json({
        success: false,
        message: "Stan not found or data not changed",
      });
    }

    const updatedStan = await userModel.findOne({
      where: { stanID: stanID },
    });

    return res.json({
      success: true,
      data: updatedStan,
      message: "Data Stan has been updated",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteStan = async (req, res) => {
  try {
    const stanID = req.params.id;

    const deleted = await userModel.destroy({
      where: { stanID: stanID },
    });

    if (deleted === 0) {
      return res.status(404).json({
        success: false,
        message: "Stan not found",
      });
    }

    return res.json({
      success: true,
      message: "Stan has been deleted",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllStan = async (req, res) => {
  try {
    const stans = await userModel.findAll({
      attributes: ["stanID", "nama_stan", "nama_pemilik", "telp"],
    });

    return res.json({
      success: true,
      data: stans,
      message: "All Stan retrieved successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getStanByID = async (req, res) => {
  try {
    const { stanID } = req.params;

    const stan = await userModel.findOne({
      where: { stanID },
      attributes: ["stanID", "nama_stan", "nama_pemilik", "telp", "usersID"],
    });

    if (!stan) {
      return res.status(404).json({
        success: false,
        message: "Stan not found",
      });
    }

    return res.json({
      success: true,
      data: stan,
      message: "Stan retrieved successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
