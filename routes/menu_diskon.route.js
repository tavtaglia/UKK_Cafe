const express = require("express");
const app = express();
app.use(express.json());
const auth = require(`../controllers/auth.controller`);
const { IsAdmin, IsUser } = require("../middleware/role-validation");
const mDiskonControllers = require("../controllers/menu_diskon.controllers");

app.post("/add", auth.authorize, IsAdmin, mDiskonControllers.addMdiskon);
app.get("/", auth.authorize, IsUser, mDiskonControllers.getAllActiveDiskon);
app.get("/all", auth.authorize, IsAdmin, mDiskonControllers.getAllDiskon);
app.get("/jenis/:jenis", auth.authorize, IsUser, mDiskonControllers.menuDiskonByJenis);
app.put("/update/:id", auth.authorize, IsAdmin, mDiskonControllers.updateMdiskon);
app.delete("/delete/:id", auth.authorize, IsAdmin, mDiskonControllers.deleteMdiskon);
app.get("/:stanID", auth.authorize, IsAdmin, mDiskonControllers.getDiskonByStan)

module.exports = app;
