const userModel = require(`../models/index`).siswa;
const siswaModel = require("../models/index");
const md5 = require(`md5`);
const { Op, DataTypes } = require(`sequelize`);
const upload = require("../controllers/upload_foto_users");

exports.register = (req, res) => {
  if (!req.file) {
    return res.status(422).json({
      success: false,
      message: "Foto is required",
    });
  }
  let newSiswa = {
    nama_siswa: req.body.nama_siswa,
    alamat: req.body.alamat,
    telp: req.body.telp,
    usersID: req.body.usersID,
    foto: req.file.filename,
  };
  console.log(req.body);
  console.log(req.file);
  console.log(newSiswa);
  userModel
    .create(newSiswa)
    .then((result) => {
      return res.json({
        success: true,
        data: result,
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

exports.login = (req, res) => {
  const { usersID, password } = req.body;
  if (!usersID || !password) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required",
    });
  }

  userModel
    .findOne({
      where: {
        usersID: usersID,
      },
    })
    .then((siswa) => {
      if (!siswa) {
        return res.status(404).json({
          success: false,
          message: "Siswa not found",
        });
      }
      const hashedPassword = md5(password);
      if (siswa.password !== hashedPassword) {
        return res.status(401).json({
          success: false,
          message: "Incorrect password",
        });
      }
      return res.json({
        success: true,
        message: "Login successful",
        data: siswa,
      });
    })
    .catch((error) => {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    });
};

exports.createSiswa = (req, res) => {
  if (!req.file) {
    return res.status(422).json({
      success: false,
      message: "Foto is required",
    });
  }

  const newSiswa = {
    nama_siswa: req.body.nama_siswa,
    alamat: req.body.alamat,
    telp: req.body.telp,
    usersID: req.body.usersID,
    foto: req.file.filename,
  };

  userModel
    .create(newSiswa)
    .then((result) => {
      return res.json({
        success: true,
        data: result,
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

exports.updateSiswa = async (req, res) => {
  try {
    const usersID = req.params.id;
    let dataSiswa = {
      nama_siswa: req.body.nama_siswa,
      alamat: req.body.alamat,
      telp: req.body.telp,
    };

    if (req.file) {
      dataSiswa.foto = req.file.filename;
    }

    const [updated] = await userModel.update(dataSiswa, {
      where: { usersID: usersID },
    });

    if (updated === 0) {
      return res.status(404).json({
        success: false,
        message: "Siswa not found or data not changed",
      });
    }
    const updatedSiswa = await userModel.findOne({
      where: { usersID: usersID },
    });
    return res.json({
      success: true,
      data: updatedSiswa,
      message: "Data Siswa has been updated",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteSiswa = async (req, res) => {
  const siswaID = req.params.id;

  try {
    const deleted = await userModel.destroy({
      where: { siswaID: siswaID },
    });

    if (deleted === 0) {
      return res.status(404).json({
        success: false,
        message: "Siswa not found",
      });
    }

    return res.json({
      success: true,
      message: "Siswa has been deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.findSiswaByID = async (req, res) => {
  const siswaID = req.params.id;

  try {
    const siswa = await userModel.findOne({
      attributes: [
        "siswaID",
        "nama_siswa",
        "alamat",
        "telp",
        "usersID",
        "foto",
      ],
      where: { siswaID: siswaID },
    });

    if (!siswa) {
      return res.status(404).json({
        success: false,
        message: "Siswa not found",
      });
    }

    return res.json({
      success: true,
      data: siswa,
      message: "Data siswa has been loaded",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllSiswa = async (req, res) => {
  try {
    const siswa = await userModel.findAll({
      attributes: [
        "siswaID",
        "nama_siswa",
        "alamat",
        "telp",
        "usersID",
        "foto",
      ],
    });

    return res.json({
      success: true,
      data: siswa,
      message: "All siswa data has been loaded",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
