const express = require('express')
const app = express()
app.use(express.json())
const usersController = require("../controllers/users.controllers");

app.post("/add", usersController.addUsers)
app.put("/:id", usersController.updateUsers)
app.get("/:key", usersController.findUsers)
app.delete("/:id", usersController.deleteUsers)
app.get("/", usersController.getAllUsers)


module.exports = app