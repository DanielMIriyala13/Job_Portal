import express from "express";
import { isAuthenticated, authorizeRoles } from "../middlewares/isAuthenticated.js";
import {
  applyJob,
  getApplicants,
  getAppliedJobs,
  updateStatus,
} from "../controllers/application.controller.js";

const router = express.Router();

// Allow both GET and POST for applyJob to ensure smooth frontend compatibility
router.route("/apply/:id").post(isAuthenticated, authorizeRoles("student"), applyJob);
router.route("/apply/:id").get(isAuthenticated, authorizeRoles("student"), applyJob);

router.route("/get").get(isAuthenticated, authorizeRoles("student"), getAppliedJobs);
router.route("/:id/applicants").get(isAuthenticated, authorizeRoles("recruiter"), getApplicants);
router.route("/status/:id").post(isAuthenticated, authorizeRoles("recruiter"), updateStatus);

export default router;
