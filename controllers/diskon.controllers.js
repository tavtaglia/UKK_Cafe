const diskonModel = require("../models/index").diskon;
const { Op } = require(`sequelize`);
const express = require("express");
const app = express();
app.use(express.json());

exports.createDiskon = async (req, res) => {
  console.log("req.body:", req.body);

  const convertDate = (inputDate) => {  //konversi format inputan 
    if (!inputDate || typeof inputDate !== "string") {
      throw new Error("Invalid date. Format must be DD-MM-YYYY.");
    }
    const [day, month, year] = inputDate.split("-");
    return `${year}-${month}-${day}`;
  };  

  try {
    // validasi input
    if (
      !req.body.nama_diskon ||
      !req.body.persentase_diskon ||
      !req.body.tanggal_awal ||
      !req.body.tanggal_akhir ||
      !req.body.stanID
    ) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    let newDiskon = {
      nama_diskon: req.body.nama_diskon,
      persentase_diskon: req.body.persentase_diskon,
      tanggal_awal: convertDate(req.body.tanggal_awal),
      tanggal_akhir: convertDate(req.body.tanggal_akhir),
      stanID: parseInt(req.body.stanID), // <- pastikan ini angka
    };

    // validasi stanID setelah konversi
    if (isNaN(newDiskon.stanID)) {
      return res.status(400).json({
        success: false,
        message: "stanID must be a valid number.",
      });
    }

    const diskon = await diskonModel.create(newDiskon);
    return res.json({
      success: true,
      data: diskon,
      message: "New discount can be applied!",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllDiskons = async (req, res) => {
  try {
    const diskons = await diskonModel.findAll();

    return res.status(200).json({
      success: true,
      data: diskons,
      message: "All discounts have been displayed.",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateDiskon = async (req, res) => {
  let diskonID = req.params.id;

  const convertDate = (inputDate) => {
    if (!inputDate || typeof inputDate !== "string") {
      throw new Error("Invalid date. Format must be DD-MM-YYYY.");
    }
    const [day, month, year] = inputDate.split("-");
    return `${year}-${month}-${day}`;
  };

  let dataDiskon = {
    nama_diskon: req.body.nama_diskon,
    persentase_diskon: req.body.persentase_diskon,
    tanggal_awal: convertDate(req.body.tanggal_awal),
    tanggal_akhir: convertDate(req.body.tanggal_akhir),
    stanID: parseInt(req.body.stanID),
  };

  diskonModel
    .update(dataDiskon, { where: { diskonID: diskonID } })
    .then((result) => {
      return res.json({
        success: true,
        data: dataDiskon,
        message: `Discount ${diskonID} has been updated.`,
      });
    })
    .catch((error) => {
      return res.json({
        success: false,
        message: error.message,
      });
    });
};

exports.deleteMenu = (req, res) => {
  let diskonID = req.params.id;
  diskonModel
    .destroy({ where: { diskonID: diskonID } })
    .then((result) => {
      if (result === 0) {
        return res.json({
          success: false,
          message: `No discount found with ID ${diskonID}.`,
        });
      }

      return res.json({
        success: true,
        message: `Discount ${diskonID} has been deleted.`,
      });
    })
    .catch((error) => {
      return res.json({
        success: false,
        message: error.message,
      });
    });
};
