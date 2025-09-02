const { validationResult, body } = require(`express-validator`);

const validateUser = [
  body("nama_siswa").notEmpty().withMessage("Nama Siswa is required"),
  body("alamat").notEmpty().withMessage("Alamat is required"),
  body("telp").notEmpty().withMessage("Telp is required"),
  body("usersID").notEmpty().withMessage("usersID is required"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      /** get all error message*/
      let errMessage = errors
        .array()
        .map((it) => it.msg)
        .join(",");

      /** return error message with code 422 */
      return res.status(422).json({
        success: false,
        message: errMessage,
      });
    }
    next(); // Proceed to the next middleware/route handler if validation passes
  },
];

const validateAdmin = [
  body("nama_stan").notEmpty().withMessage("Nama Stan is required"),
  body("nama_pemilik").notEmpty().withMessage("Nama Admin is required"),
  body("telp").notEmpty().withMessage("Telp is required"),
  body("usersID").notEmpty().withMessage("usersID is required"),

  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      /** get all error message*/
      let errMessage = errors
        .array()
        .map((it) => it.msg)
        .join(",");

      /** return error message with code 422 */
      return res.status(422).json({
        success: false,
        message: errMessage,
      });
    }
    next(); // Proceed to the next middleware/route handler if validation passes
  },
];
module.exports = { validateUser, validateAdmin };
