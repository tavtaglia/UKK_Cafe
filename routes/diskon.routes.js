const express = require("express");
const app = express();
app.use(express.json());
const auth = require(`../controllers/auth.controller`);
const { IsAdmin, IsUser } = require("../middleware/role-validation");
const diskonControllers = require("../controllers/diskon.controllers");

app.post("/add", auth.authorize, IsAdmin, diskonControllers.createDiskon);
app.get("/", auth.authorize, IsAdmin, diskonControllers.getAllDiskons);
app.put("/:id", auth.authorize, IsAdmin, diskonControllers.updateDiskon);
app.delete("/:id", auth.authorize, IsAdmin, diskonControllers.deleteMenu);

module.exports = app;
