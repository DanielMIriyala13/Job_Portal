import express from "express";
import { isAuthenticated, authorizeRoles } from "../middlewares/isAuthenticated.js";
import {
  getCompany,
  getCompanyByID,
  registerCompany,
  updateCompany,
} from "../controllers/company.controller.js";
import { companyValidator } from "../middlewares/validator.js";
import { upload } from "../middlewares/multer.js";

const router = express.Router();

router.route("/register").post(isAuthenticated, authorizeRoles("recruiter"), companyValidator, registerCompany);
router.route("/get").get(isAuthenticated, authorizeRoles("recruiter"), getCompany);
router.route("/get/:id").get(isAuthenticated, authorizeRoles("recruiter", "student"), getCompanyByID);
router.route("/update/:id").put(isAuthenticated, authorizeRoles("recruiter"), upload.single("file"), updateCompany);

export default router;
