const multer = require("multer");
const path = require("path");
const fs = require("fs");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "./image";
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir);
    }
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `cover-${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({
  storage: storage,
  fileFilter: (req, file, cb) => {
    const acceptedType = ["image/jpg", "image/jpeg", "image/png"];
    if (!acceptedType.includes(file.mimetype)) {
      return cb(new Error(`Invalid file type (${file.mimetype})`));
    }
    cb(null, true);
  },
  limits: { fileSize: 1 * 1024 * 1024 }, // Maksimum 1MB
});

module.exports = upload;
