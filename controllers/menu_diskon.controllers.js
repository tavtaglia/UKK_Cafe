const mdiskonModel = require("../models/index").menu_diskon;
const menuModel = require("../models/index").menu;
const diskonModel = require("../models/index").diskon;
const { Op } = require(`sequelize`);
const express = require("express");
const app = express();
app.use(express.json());
const moment = require("moment");

exports.addMdiskon = async (req, res) => {
  try {
    const { menuID, diskonID } = req.body;

    if (!menuID || !diskonID) {
      return res.status(400).json({
        success: false,
        message: "menuID and diskonID must be provided.",
      });
    }

    const newMdiskon = await mdiskonModel.create({
      menuID,
      diskonID,
    });

    return res.status(201).json({
      success: true,
      data: newMdiskon,
      message: "Discounted Menu entry has been added successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllActiveDiskon = (req, res) => {
  mdiskonModel
    .findAll({
      attributes: ["menuID", "diskonID", "createdAt", "updatedAt"], // no stanID
      include: [
        {
          model: menuModel,
          attributes: ["menuID", "nama_makanan", "harga", "stanID"],
        },
        {
          model: diskonModel,
          as:'diskon',
          attributes: [
            "diskonID",
            "nama_diskon",
            "persentase_diskon",
            "tanggal_awal",
            "tanggal_akhir",
            "stanID",
          ],
          where: {
            tanggal_awal: { [Op.lte]: new Date() },
            tanggal_akhir: { [Op.gte]: new Date() },
          },
        },
      ],
    })

    .then((data) => {
      const result = data
        .map((item) => {
          const menu = item.menu;
          const diskon = item.diskon;

          if (!menu || !diskon) return null;

          const hargaAsli = menu.harga;
          const diskonPersen = diskon.persentase_diskon;
          const hargaDiskon = hargaAsli - (hargaAsli * diskonPersen) / 100;

          const now = new Date();
          const mulai = new Date(diskon.tanggal_awal);
          const akhir = new Date(diskon.tanggal_akhir);

          if (now < mulai || now > akhir) return null;

          return {
            id: item.id,
            nama_makanan: menu.nama_makanan,
            harga_asli: hargaAsli,
            nama_diskon: diskon.nama_diskon,
            harga_setelah_diskon: Math.round(hargaDiskon),
            tanggal_awal: diskon.tanggal_awal,
            tanggal_akhir: diskon.tanggal_akhir,
            stanID: menu.stanID,
          };
        })
        .filter((item) => item !== null);

      return res.json({
        success: true,
        data: result,
        message: "All active menu diskon have been loaded.",
      });
    })
    .catch((error) => {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    });
};

exports.getAllDiskon = (req, res) => {
  mdiskonModel
    .findAll({
      attributes: ["menuID", "diskonID", "createdAt", "updatedAt"],
      include: [
        {
          model: menuModel,
          attributes: ["menuID", "nama_makanan", "harga", "stanID"],
        },
        {
          model: diskonModel,
          as: 'diskon',
          attributes: [
            "diskonID",
            "nama_diskon",
            "persentase_diskon",
            "tanggal_awal",
            "tanggal_akhir",
            "stanID",
          ],
        },
      ],
    })
    .then((data) => {
      const result = data
        .map((item) => {
          const menu = item.menu;
          const diskon = item.diskon;

          if (!menu || !diskon) return null;

          const hargaAsli = menu.harga;
          const diskonPersen = diskon.persentase_diskon;
          const hargaDiskon = hargaAsli - (hargaAsli * diskonPersen) / 100;

          return {
            id: item.id,
            nama_makanan: menu.nama_makanan,
            harga_asli: hargaAsli,
            nama_diskon: diskon.nama_diskon,
            persentase_diskon:diskon.persentase_diskon,
            harga_setelah_diskon: Math.round(hargaDiskon),
            tanggal_awal: diskon.tanggal_awal,
            tanggal_akhir: diskon.tanggal_akhir,
            stanID: menu.stanID,
          };
        })
        .filter((item) => item !== null);

      return res.json({
        success: true,
        data: result,
        message: "All menu diskon have been loaded.",
      });
    })
    .catch((error) => {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    });
};

exports.menuDiskonByJenis = async (req, res) => {
  const jenis = req.params.jenis;
  if (!jenis || !["makanan", "minuman"].includes(jenis)) {
    return res.status(400).json({
      success: false,
      message: "-Jenis- is required and must be 'makanan' or 'minuman'.",
    });
  }

  try {
    const data = await mdiskonModel.findAll({
      include: [
        {
          model: menuModel,
          where: { jenis },
          attributes: [
            "menuID",
            "nama_makanan",
            "harga",
            "jenis",
            "foto",
            "deskripsi",
            "stanID",
          ],
        },
        {
          model: diskonModel,
          as: 'diskon',
          attributes: [
            "diskonID",
            "nama_diskon",
            "persentase_diskon",
            "tanggal_awal",
            "tanggal_akhir",
          ],
        },
      ],
    });

    const result = data
      .map((item) => {
        const menu = item.menu;
        const diskon = item.diskon;

        if (!menu || !diskon) return null;

        const hargaDiskon =
          menu.harga - (menu.harga * diskon.persentase_diskon) / 100;

        return {
          menuID: menu.menuID,
          nama_makanan: menu.nama_makanan,
          harga_asli: menu.harga,
          harga_setelah_diskon: Math.round(hargaDiskon),
          jenis: menu.jenis,
          foto: menu.foto,
          deskripsi: menu.deskripsi,
          nama_diskon: diskon.nama_diskon,
          persentase_diskon: diskon.persentase_diskon,
          tanggal_awal: diskon.tanggal_awal,
          tanggal_akhir: diskon.tanggal_akhir,
          stanID: menu.stanID,
        };
      })
      .filter((item) => item !== null);

    return res.json({
      success: true,
      data: result,
      message: `Discounted menus of type ${jenis} loaded successfully.`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateMdiskon = async (req, res) => {
  const id = req.params.id;
  const { menuID, diskonID } = req.body;

  if (!menuID || !diskonID) {
    return res.status(400).json({
      success: false,
      message: "menuID and diskonID must be provided.",
    });
  }

  try {
    const mdiskon = await mdiskonModel.findByPk(id);

    if (!mdiskon) {
      return res.status(404).json({
        success: false,
        message: "Menu not found.",
      });
    }

    await mdiskon.update({ menuID, diskonID });

    return res.json({
      success: true,
      data: mdiskon,
      message: "Menu has been updated successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteMdiskon = async (req, res) => {
  const id = req.params.id;

  try {
    const mdiskon = await mdiskonModel.findByPk(id);

    if (!mdiskon) {
      return res.status(404).json({
        success: false,
        message: "Menu not found",
      });
    }

    await mdiskon.destroy();

    return res.json({
      success: true,
      message: "Menu has been deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getDiskonByStan = async (req, res) => {
  const stanID = req.params.stanID;

  try {
    const data = await mdiskonModel.findAll({
      include: [
        {
          model: menuModel,
          where: { stanID }, 
          attributes: ["menuID", "nama_makanan", "harga", "stanID"],
        },
        {
          model: diskonModel,
          as: 'diskon',
          attributes: [
            "diskonID",
            "nama_diskon",
            "persentase_diskon",
            "tanggal_awal",
            "tanggal_akhir",
          ],
        },
      ],
    });

    const result = data.map((item) => {
      const menu = item.menu;
      const diskon = item.diskon;

      const hargaDiskon = menu.harga - (menu.harga * diskon.persentase_diskon) / 100;

      return {
        menuID: menu.menuID,
        nama_makanan: menu.nama_makanan,
        harga_asli: menu.harga,
        harga_setelah_diskon: Math.round(hargaDiskon),
        nama_diskon: diskon.nama_diskon,
        tanggal_awal: diskon.tanggal_awal,
        tanggal_akhir: diskon.tanggal_akhir,
        stanID: menu.stanID,
      };
    });

    if (data.length === 0) {
      return res.status(404).json({
        success: false,
        data: [],
        message: `Stan with ID ${stanID} not found or has no discounted menu.`,
      });
    }

    return res.json({
      success: true,
      data: result,
      message: `Discounted menus for stan ${stanID} have been successfully loaded.`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};


