const express = require("express");
const app = express();
app.use(express.json());
const auth = require(`../controllers/auth.controller`);

app.post("/siswa", auth.authenticateSiswa);
app.post("/", auth.authenticateStan);

module.exports = app;
