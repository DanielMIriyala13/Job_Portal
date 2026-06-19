import jwt from "jsonwebtoken";
import User from "../models/user.model.js";

export const isAuthenticated = async (req, res, next) => {
  try {
    const token = req.cookies?.token;
    if (!token) {
      return res.status(401).json({
        message: "User Not Authenticated",
        success: false,
      });
    }

    const decodeToken = jwt.verify(token, process.env.SECRET_KEY);
    if (!decodeToken) {
      return res.status(401).json({
        message: "Invalid token",
        success: false,
      });
    }

    req.id = decodeToken.userId;
    next();
  } catch (error) {
    console.error("JWT Verification Error:", error.message);
    return res.status(401).json({
      message: "Session expired or invalid token. Please log in again.",
      success: false,
    });
  }
};

export const authorizeRoles = (...roles) => {
  return async (req, res, next) => {
    try {
      const user = await User.findById(req.id);
      if (!user) {
        return res.status(404).json({
          message: "User not found",
          success: false,
        });
      }
      if (!roles.includes(user.role)) {
        return res.status(403).json({
          message: `Forbidden: Access restricted to ${roles.join(" or ")} accounts.`,
          success: false,
        });
      }
      next();
    } catch (error) {
      console.error("Authorization Error:", error.message);
      return res.status(500).json({
        message: "Authorization check failed.",
        success: false,
      });
    }
  };
};
