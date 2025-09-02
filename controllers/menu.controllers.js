/** load model for `users` table */
const menuModel = require(`../models/index`).menu;
const mdiskonModel = require('../models/index').menu_diskon;
const diskonModel = require('../models/index').diskon;
/** load Operation from Sequelize */
const { Op } = require(`sequelize`);
const upload = require("../controllers/upload_foto_users");

exports.addMenu = async (req, res) => {
  if (!req.file) {
    return res.status(422).json({
      success: false,
      message: "Menu Photo is required",
    });
  }
  let newMenu = {
    nama_makanan: req.body.nama_makanan,
    harga: req.body.harga,
    jenis: req.body.jenis, // harus enum: 'makanan' atau 'minuman'
    deskripsi: req.body.deskripsi,
    foto: req.file.filename,
    stanID: req.body.stanID,
  };

  menuModel
    .create(newMenu)
    .then((menu) => {
      return res.json({
        success: true,
        data: menu,
        message: "New menu has been inserted!",
      });
    })
    .catch((error) => {
      return res.status(500).json({
        success: false,
        message: error.message,
      });
    });
};

exports.findMenu = async (req, res) => {
  let keyword = req.params.id;

  if (!keyword) {
    return res.status(400).json({
      success: false,
      message: "Keyword MenuID is required",
    });
  }

  try {
    let menu = await menuModel.findAll({
      attributes: [
        "menuID",
        "nama_makanan",
        "harga",
        "jenis",
        "foto",
        "deskripsi",
        "stanID",
      ],
      where: {
        menuID: { [Op.like]: `%${keyword}%` },
      },
    });

    if (menu.length === 0) {
      return res.status(404).json({
        success: false,
        message: "There's no menu with that menuID",
      });
    }

    return res.json({
      success: true,
      data: menu,
      message: "Menu with matching ID has been loaded",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.menubyJenis = async (req, res) => {
  let jenis = req.params.jenis;
  if (!jenis) {
    return res.status(400).json({
      success: false,
      message: "-Jenis- is required (makanan / minuman)",
    });
  }

  try {
    let menu = await menuModel.findAll({
      attributes: [
        "menuID",
        "nama_makanan",
        "harga",
        "jenis",
        "foto",
        "deskripsi",
        "stanID",
      ],
      where: { jenis: jenis },
    });
    return res.json({
      success: true,
      data: menu,
      message: `All ${jenis} has been showed`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllMenu = async (req, res) => {
  let menu = await menuModel.findAll();
  return res.json({
    success: true,
    data: menu,
    message: `All menu have been loaded`,
  });
};

exports.getAllMenuAdmin = async (req, res) => {
  let menu = await menuModel.findAll();
  return res.json({
    success: true,
    data: menu,
    message: `All menu have been loaded`,
  });
};

exports.updateMenu = (req, res) => {
  let dataMenu = {
    nama_makanan: req.body.nama_makanan,
    harga: req.body.harga,
    jenis: req.body.jenis, // enum: 'makanan'  'minuman'
    deskripsi: req.body.deskripsi,
    foto: req.file.filename,
    stanID: req.body.stanID,
  };
  let menuID = req.params.id;
  menuModel
    .update(dataMenu, { where: { menuID: menuID } })
    .then((result) => {
      return res.json({
        success: true,
        data: dataMenu,
        message: "Menu has been updated",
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
  let menuID = req.params.id;
  menuModel
    .destroy({ where: { menuID: menuID } })
    .then((result) => {
      return res.json({
        success: true,
        message: `Menu has been deleted`,
      });
    })
    .catch((error) => {
      return res.json({
        success: false,
        message: error.message,
      });
    });
};

exports.getAllMenuWithActiveDiskon = async (req, res) => {
  try {
    // Ambil menu dengan diskon aktif
    const activeDiskonMenu = await mdiskonModel.findAll({
      attributes: ["menuID", "diskonID", "createdAt", "updatedAt"],
      include: [
        {
          model: menuModel,
          attributes: ["menuID", "nama_makanan", "harga", "stanID"],
        },
        {
          model: diskonModel,
          as:'diskon',          attributes: [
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
    });

    // Ambil semua menu umum (general)
    const allMenu = await menuModel.findAll();

    // Gabungkan kedua hasilnya
    const result = {
      activeDiskonMenu: activeDiskonMenu.map((item) => {
        const menu = item.menu;
        const diskon = item.diskon;
        const hargaAsli = menu.harga;
        const diskonPersen = diskon.persentase_diskon;
        const hargaDiskon = hargaAsli - (hargaAsli * diskonPersen) / 100;

        return {
          menuID: menu.menuID,
          nama_makanan: menu.nama_makanan,
          harga_asli: hargaAsli,
          harga_setelah_diskon: Math.round(hargaDiskon),
          nama_diskon: diskon.nama_diskon,
          tanggal_awal: diskon.tanggal_awal,
          tanggal_akhir: diskon.tanggal_akhir,
          stanID: menu.stanID,
        };
      }),

      allMenu: allMenu.map((menu) => ({
        menuID: menu.menuID,
        nama_makanan: menu.nama_makanan,
        harga: menu.harga,
        jenis: menu.jenis,
        foto: menu.foto,
        deskripsi: menu.deskripsi,
        stanID: menu.stanID,
      })),
    };

    return res.json({
      success: true,
      data: result,
      message: "Menu with active discounts and all general menu loaded",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

