import express from "express";
import { isAuthenticated, authorizeRoles } from "../middlewares/isAuthenticated.js";
import {
  createJob,
  getAdminJobs,
  getAllJob,
  getSingleJobByID,
  deleteJob,
} from "../controllers/job.controller.js";
import { jobPostValidator } from "../middlewares/validator.js";

const router = express.Router();

router.route("/post").post(isAuthenticated, authorizeRoles("recruiter"), jobPostValidator, createJob);
router.route("/get-admin-jobs").get(isAuthenticated, authorizeRoles("recruiter"), getAdminJobs);
router.route("/get").get(isAuthenticated, getAllJob);
router.route("/get/:id").get(isAuthenticated, getSingleJobByID);

// Admin job deletion endpoint
router.route("/delete/:id").delete(isAuthenticated, authorizeRoles("admin"), deleteJob);

export default router;
