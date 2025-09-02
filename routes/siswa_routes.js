const express = require("express");
const app = express();
app.use(express.json());
const siswaControllers = require("../controllers/siswa.controllers");
const menuControllers = require("../controllers/menu.controllers");
const { validateUser } = require("../middleware/user-validation");
const upload = require("../controllers/upload_foto_users");
const { IsAdmin, IsUser } = require("../middleware/role-validation");

app.post("/reg", upload.single("foto"), validateUser, siswaControllers.register);
app.get("/", IsUser, menuControllers.getAllMenu);

module.exports = app;
