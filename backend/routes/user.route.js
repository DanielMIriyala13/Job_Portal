import express from "express";
import {
  login,
  logout,
  register,
  updateProfile,
  getAllUsers,
  toggleBlockUser,
  getProfile,
} from "../controllers/user.controller.js";
import { isAuthenticated, authorizeRoles } from "../middlewares/isAuthenticated.js";
import { registerValidator, loginValidator } from "../middlewares/validator.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.route("/register").post(registerValidator, register);
router.route("/login").post(loginValidator, login);
router.route("/logout").get(isAuthenticated, logout);
router.route("/me").get(isAuthenticated, getProfile);
router.route("/profile/update").post(isAuthenticated, upload.single("file"), updateProfile);

// Admin-only routes
router.route("/admin/users").get(isAuthenticated, authorizeRoles("admin"), getAllUsers);
router.route("/admin/user/block/:id").put(isAuthenticated, authorizeRoles("admin"), toggleBlockUser);

export default router;
