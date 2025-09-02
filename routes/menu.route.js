const express = require("express");
const app = express();
app.use(express.json());
const menuControllers = require(`../controllers/menu.controllers`);
const upload = require("../controllers/upload_foto_users");
const auth = require(`../controllers/auth.controller`);
const { IsAdmin, IsUser } = require("../middleware/role-validation");

app.post("/add", auth.authorize, upload.single("foto"), IsAdmin, menuControllers.addMenu);
app.get("/find/:id", auth.authorize, IsUser, menuControllers.findMenu);
app.get("/", auth.authorize, IsUser, menuControllers.getAllMenu);
app.get("/admin-menu", auth.authorize, IsAdmin, menuControllers.getAllMenuAdmin);
app.put("/:id", auth.authorize, IsAdmin, upload.single("foto"), menuControllers.updateMenu);
app.delete("/:id", auth.authorize, IsAdmin, menuControllers.deleteMenu);
app.get("/jenis/:jenis", auth.authorize, IsUser, menuControllers.menubyJenis);
app.get("/all-menu", auth.authorize, IsUser, menuControllers.getAllMenuWithActiveDiskon);

module.exports = app;
