const mdiskonModel = require("../models/index").menu_diskon;
const diskonModel = require("../models/index");
const menuModel = require("../models/index").menu;
const transaksiModel = require("../models/index").transaksi;
const detailTransaksiModel = require("../models/index").detail_transaksi;
const PDFDocument = require("pdfkit");
const fs = require("fs");
const path = require("path");
const { Op } = require("sequelize");
const express = require("express");
const app = express();
app.use(express.json());

exports.createOrder = async (req, res) => {
  try {
    // Ambil data yang dikirim dalam body request
    const { siswaID, stanID, tanggal, menuList } = req.body;

    // Validasi input
    if (!siswaID || !stanID || !Array.isArray(menuList) || menuList.length === 0) {
      return res.status(400).json({
        success: false,
        message: "siswaID, stanID, and menuList are required",
      });
    }

    // Buat transaksi baru di database
    const newTransaksi = await transaksiModel.create({
      siswaID,
      stanID,
      tanggal,
      status: "belum dikonfirm", // Status pesanan awal
    });

    // Ambil menu yang dipesan berdasarkan menuID
    const menuIDs = menuList.map((item) => item.menuID);
    const menus = await menuModel.findAll({
      where: { menuID: menuIDs },
    });

    // Cek apakah semua menu yang dipesan ada dalam database
    if (menus.length !== menuList.length) {
      return res.status(404).json({
        success: false,
        message: "Some menu items were not found",
      });
    }

    // Ambil diskon aktif untuk setiap menu yang dipesan
    const mdiskons = await mdiskonModel.findAll({
      where: { menuID: menuIDs },
      include: [
        {
          model: require("../models/index").diskon,
          as: "diskon",
          where: {
            tanggal_awal: { [Op.lte]: tanggal },
            tanggal_akhir: { [Op.gte]: tanggal },
          },
          attributes: ["nama_diskon", "persentase_diskon"],
        },
      ],
    });

    const detailData = [];

    // Proses setiap item menu untuk menghitung harga akhir setelah diskon
    for (const item of menuList) {
      const menu = menus.find((m) => m.menuID === item.menuID);
      const diskonItem = mdiskons.find((d) => d.menuID === item.menuID);

      let hargaFinal = menu.harga;
      let nama_diskon = null;
      let persentase_diskon = null;

      // Jika ada diskon, hitung harga setelah diskon
      if (diskonItem && diskonItem.diskon) {
        persentase_diskon = diskonItem.diskon.persentase_diskon;
        nama_diskon = diskonItem.diskon.nama_diskon;
        hargaFinal = hargaFinal - (hargaFinal * persentase_diskon) / 100;
      }

      // Masukkan detail transaksi ke array
      detailData.push({
        transaksiID: newTransaksi.transaksiID,
        menuID: item.menuID,
        qty: item.qty,
        harga_beli: hargaFinal,
        nama_diskon,
        persentase_diskon,
      });
    }

    // Simpan detail transaksi ke database
    const dbDetails = detailData.map((d) => ({
      transaksiID: d.transaksiID,
      menuID: d.menuID,
      qty: d.qty,
      harga_beli: d.harga_beli,
    }));

    await detailTransaksiModel.bulkCreate(dbDetails);

    // Hitung total harga dari semua item
    const totalHarga = detailData.reduce((sum, item) => {
      return sum + item.qty * item.harga_beli;
    }, 0);

    const hasDiscount = detailData.some(
      (item) => item.nama_diskon && item.persentase_diskon
    );

    // Kirim response dengan data transaksi yang sudah dibuat
    return res.status(201).json({
      success: true,
      data: {
        transaksi: newTransaksi,
        detail: detailData,
        totalHarga,
      },
      message: hasDiscount
        ? "Order has been placed successfully. You got a discounted price!"
        : "Order has been placed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const orders = await transaksiModel.findAll({
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          attributes: ["detailID", "menuID", "qty", "harga_beli"],
        },
      ],
    });

    return res.json({
      success: true,
      data: orders,
      message: "All orders have been loaded",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getTransactionDetails = async (req, res) => {
  const { transaksiID } = req.params;

  try {
    const transaksi = await transaksiModel.findOne({
      where: { transaksiID },
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          attributes: ["detailID", "menuID", "qty", "harga_beli"],
        },
      ],
    });

    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }
    return res.json({
      success: true,
      data: {
        transaksi,
      },
      message: "Transaction details loaded successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateStatus = async (req, res) => {
  const { transaksiID } = req.params;
  const { status } = req.body;

  const allowedStatus = ["belum dikonfirm", "dimasak", "diantar", "sampai"];

  if (!allowedStatus.includes(status)) {
    return res.status(400).json({
      success: false,
      message: "Invalid Status",
    });
  }

  try {
    const transaksi = await transaksiModel.findOne({
      where: { transaksiID },
    });

    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    transaksi.status = status;
    await transaksi.save();

    return res.json({
      success: true,
      message: `The order status has been successfully changed to  ${status}`,
      data: transaksi,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.deleteOrder = async (req, res) => {
  const { transaksiID } = req.params;

  try {
    const transaksi = await transaksiModel.findOne({
      where: { transaksiID },
    });

    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: "Transaction not found",
      });
    }

    await detailTransaksiModel.destroy({
      where: { transaksiID },
    });

    await transaksiModel.destroy({
      where: { transaksiID },
    });

    return res.status(200).json({
      success: true,
      message: "Order has been deleted successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getOrdersByMonth = async (req, res) => {
  try {
    const { bulan } = req.query;

    if (!bulan || !/^\d{4}-\d{2}$/.test(bulan)) {
      return res.status(400).json({
        success: false,
        message: "Parameter must be in the format YYYY-MM (e.g., 2025-05).",
      });
    }

    const startDate = new Date(`${bulan}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    const orders = await transaksiModel.findAll({
      where: {
        tanggal: {
          [Op.gte]: startDate,
          [Op.lt]: endDate,
        },
      },
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          attributes: ["detailID", "menuID", "qty", "harga_beli"],
        },
      ],
    });

    return res.status(200).json({
      success: true,
      data: orders,
      message: `Transactions for month ${bulan} have been successfully retrieved`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getMonthlyIncomeByStan = async (req, res) => {
  const { bulan, tahun, stanID } = req.query;

  try {
    if (!bulan || !tahun || !stanID) {
      return res.status(400).json({
        success: false,
        message: "Month, year, and stanID are required",
      });
    }

    const startDate = new Date(`${tahun}-${bulan}-01`);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 1);

    // Ambil transaksi 'sampai' sesuai bulan & stan
    const transaksi = await transaksiModel.findAll({
      where: {
        status: "sampai",
        stanID,
        tanggal: {
          [Op.gte]: startDate,
          [Op.lt]: endDate,
        },
      },
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          attributes: ["qty", "harga_beli"],
        },
      ],
    });

    // Hitung total pemasukan
    let totalPemasukan = 0;
    transaksi.forEach((t) => {
      t.detail_transaksis.forEach((d) => {
        totalPemasukan += d.qty * d.harga_beli;
      });
    });

    return res.json({
      success: true,
      bulan,
      tahun,
      stanID,
      totalPemasukan,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getHistoryBySiswa = async (req, res) => {
  const { siswaID } = req.params;
  const { bulan } = req.query;

  try {
    const whereClause = { siswaID }; // Memfilter transaksi dengan siswaID yg di request

    if (bulan && /^\d{4}-\d{2}$/.test(bulan)) {
      const startDate = new Date(`${bulan}-01`);
      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + 1);
      whereClause.tanggal = { [Op.gte]: startDate, [Op.lt]: endDate };
    }

    const transaksi = await transaksiModel.findAll({
      where: whereClause,
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          include: {
            model: menuModel,
            attributes: ["nama_makanan", "harga"],
          },
        },
      ],
      order: [["tanggal", "DESC"]],
    });

    if (transaksi.length === 0) {
      return res.status(404).json({
        success: false,
        data: [],
        message: `There's no history for studentID ${siswaID}${bulan ? " in " + bulan : ""}`,
      });
    }

    return res.status(200).json({
      success: true,
      data: transaksi,
      message: `Transaction history for studentID ${siswaID} has been successfully retrieved${
        bulan ? " for the month of " + bulan : ""
      }`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getHistoryByStan = async (req, res) => {
  const { stanID } = req.params;

  try {
    const transaksi = await transaksiModel.findAll({
      where: { stanID },
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          include: {
            model: menuModel,
            attributes: ["nama_makanan", "harga"],
          },
        },
      ],
      order: [["tanggal", "DESC"]],
    });

    if (!transaksi || transaksi.length === 0) {
      return res.status(404).json({
        success: false,
        message: `No transactions found for stanID ${stanID}`,
      });
    }

    return res.status(200).json({
      success: true,
      data: transaksi,
      message: `Transaction history for stanID ${stanID} has been successfully retrieved`,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.generateInvoice = async (req, res) => {
  const { transaksiID } = req.params;

  try {
    const transaksi = await transaksiModel.findOne({
      where: { transaksiID },
      include: [
        {
          model: detailTransaksiModel,
          as: "detail_transaksis",
          include: {
            model: menuModel,
            attributes: ["nama_makanan", "harga"],
          },
        },
      ],
    });

    if (!transaksi) {
      return res.status(404).json({
        success: false,
        message: "Transaksi tidak ditemukan",
      });
    }

    const details = transaksi.detail_transaksis;
    const totalHarga = details.reduce(
      (sum, item) => sum + item.qty * item.harga_beli,
      0
    );

    const notaFolder = path.join(__dirname, "..", "Nota");
    if (!fs.existsSync(notaFolder)) {
      fs.mkdirSync(notaFolder);
    }

    const outputPath = path.join(
      notaFolder,
      `nota_transaksi_${transaksi.transaksiID}.pdf`
    );
    const doc = new PDFDocument();
    const writeStream = fs.createWriteStream(outputPath);
    doc.pipe(writeStream);

    // Header Nota
    doc.fontSize(20).text("Nota Transaksi", { align: "center" }).moveDown();

    // Info Transaksi
    doc
      .fontSize(12)
      .text(`Transaksi ID: ${transaksi.transaksiID}`)
      .text(`Siswa ID: ${transaksi.siswaID}`)
      .text(`Stan ID: ${transaksi.stanID}`)
      .text(`Tanggal: ${new Date(transaksi.tanggal).toLocaleString()}`)
      .moveDown();

    // Detail Transaksi
    doc.fontSize(14).text("Detail Transaksi:", { underline: true }).moveDown();
    details.forEach((item) => {
      doc.text(
        `${item.menu.nama_makanan} - Qty: ${item.qty} - Harga: ${
          item.harga_beli * item.qty
        }`
      );
    });
    doc.moveDown();

    // Total Harga
    doc.fontSize(14).text(`Total Harga: ${totalHarga}`, { underline: true });

    if (transaksi.diskon) {
      doc.text(
        `Diskon: ${transaksi.diskon.nama_diskon} - ${transaksi.diskon.persentase_diskon}%`
      );
      doc.text(
        `Harga Setelah Diskon: ${
          totalHarga - (totalHarga * transaksi.diskon.persentase_diskon) / 100
        }`
      );
    }

    doc.end();

    // Setelah selesai tulis ke file, kirim ke Postman
    writeStream.on("finish", () => {
      res.setHeader("Content-Type", "application/pdf");
      res.setHeader(
        "Content-Disposition",
        `inline; filename=nota_transaksi_${transaksi.transaksiID}.pdf`
      );

      const fileStream = fs.createReadStream(outputPath);
      fileStream.pipe(res);
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};