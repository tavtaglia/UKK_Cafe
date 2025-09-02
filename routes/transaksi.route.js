const express = require('express')
const app = express()
app.use(express.json())
const auth = require(`../controllers/auth.controller`)
const { IsAdmin, IsUser } = require("../middleware/role-validation")
const transaksiController = require ('../controllers/transaksi.controller');

app.post("/new", auth.authorize, IsUser, transaksiController.createOrder);
app.get("/show", auth.authorize, IsAdmin, transaksiController.getAllOrders);
app.get("/:transaksiID/details", auth.authorize, transaksiController.getTransactionDetails);
app.put("/status/:transaksiID", auth.authorize, IsAdmin, transaksiController.updateStatus);
app.delete("/delete/:transaksiID", auth.authorize, IsAdmin, transaksiController.deleteOrder);
app.get('/by-month', auth.authorize, IsAdmin, transaksiController.getOrdersByMonth);
app.get('/pemasukan', auth.authorize, IsAdmin, transaksiController.getMonthlyIncomeByStan);
app.get('/history/siswa/:siswaID', auth.authorize, IsUser, transaksiController.getHistoryBySiswa);
app.get('/history-stan/:stanID', auth.authorize, IsAdmin, transaksiController.getHistoryByStan);
app.get('/invoice/:transaksiID', auth.authorize, IsUser,transaksiController.generateInvoice);

module.exports = app;