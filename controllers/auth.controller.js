const md5 = require("md5");
const jwt = require("jsonwebtoken");
const userModel = require(`../models/index`).users;
const secret = process.env.JWT_SECRET;

const authenticateSiswa = async (req, res) => {
  const { username, passsword } = req.body;

  if (!username || !passsword) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required",
    });
  }

  try {
    const dataLogin = {
      username,
      passsword: md5(passsword),
      role: "siswa",
    };

    const dataUser = await userModel.findOne({ where: dataLogin });

    if (dataUser) {
      const payload = {
        id: dataUser.usersID,
        username: dataUser.username,
        role: dataUser.role,
      };
      const token = jwt.sign(payload, secret, { expiresIn: "24h" });

      return res.json({
        success: true,
        logged: true,
        message: "Authentication Success",
        token,
      });
    }

    return res.status(401).json({
      success: false,
      logged: false,
      message: "Authentication Failed, Invalid username or password",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const authenticateStan = async (req, res) => {
  const { username, passsword } = req.body;

  if (!username || !passsword) {
    return res.status(400).json({
      success: false,
      message: "Username and password are required",
    });
  }

  try {
    const dataLogin = {
      username,
      passsword: md5(passsword),
      role: "admin_stan",
    };

    const dataUser = await userModel.findOne({ where: dataLogin });

    if (dataUser) {
      const payload = {
        id: dataUser.usersID,
        username: dataUser.username,
        role: dataUser.role,
      };
      const token = jwt.sign(payload, secret, { expiresIn: "24h" });

      return res.json({
        success: true,
        logged: true,
        message: "Authentication Success",
        token,
      });
    }

    return res.status(401).json({
      success: false,
      logged: false,
      message: "Authentication Failed, Invalid username or password",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const authorize = (req, res, next) => {
  const authHeader = req.headers.authorization;
  console.log("HEADER:", authHeader);
  if (authHeader) {
    const token = authHeader.split(" ")[1];
    try {
      const verifiedUser = jwt.verify(token, secret);
      console.log("Verified User:", verifiedUser);
      req.user = verifiedUser;
      next();
    } catch (error) {
      console.error("Token verification error:", error);
      return res.status(403).json({
        success: false,
        auth: false,
        message: "User Unauthorized: Invalid or Expired Token",
      });
    }
  } else {
    return res.status(401).json({
      success: false,
      auth: false,
      message: "User Unauthorized: No Token Provided",
    });
  }
};

module.exports = { authenticateStan, authenticateSiswa, authorize };
