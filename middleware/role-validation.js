exports.IsUser = async (req, res, next) => {
  console.log("User in IsUser Middleware:", req.user); // Log req.user di sini
  try {
    if (!req.user || req.user.role !== "siswa") {
      return res.status(401).json({
        success: false,
        auth: false,
        message: `Forbidden! You're Not Siswa`,
      });
    }
    next();
  } catch (err) {
    console.error("Error in IsUser middleware:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};

exports.IsAdmin = async (req, res, next) => {
  console.log("IsAdmin middleware, req.user:", req.user);
  try {
    if (!req.user || req.user.role !== "admin_stan") {
      return res.status(401).json({
        success: false,
        auth: false,
        message: `Forbidden! You're Not Admin`,
      });
    }
    next();
  } catch (err) {
    console.error("Error in IsAdmin middleware:", err);
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
