const express = require("express");
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
const stanController = require("../controllers/stan.controllers");
const siswaControllers = require("../controllers/siswa.controllers");
const auth = require(`../controllers/auth.controller`);
const { validateAdmin } = require("../middleware/user-validation");
const { IsAdmin, IsUser } = require("../middleware/role-validation");
const upload = require("../controllers/upload_foto_users");

app.post("/reg", validateAdmin, stanController.register);
app.post("/create", auth.authorize, IsAdmin, upload.single("foto"), siswaControllers.createSiswa);
app.put("/:id", auth.authorize, IsAdmin, upload.single("foto"), siswaControllers.updateSiswa);
app.delete("/:id", auth.authorize, IsAdmin, siswaControllers.deleteSiswa);
app.get("/siswa/:id", auth.authorize, IsAdmin, siswaControllers.findSiswaByID);
app.get("/siswa", auth.authorize, IsAdmin, siswaControllers.getAllSiswa);
app.put("/stan/:id", auth.authorize, IsAdmin, stanController.updateStan);
app.delete("/stan/:id", auth.authorize, IsAdmin, stanController.deleteStan);
app.get("/stan", auth.authorize, IsAdmin, stanController.getAllStan);
app.get("/stan/:stanID", auth.authorize, IsAdmin, stanController.getStanByID);

module.exports = app;
