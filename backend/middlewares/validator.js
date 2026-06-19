import { body, validationResult } from "express-validator";

export const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

export const registerValidator = [
  body("fullName").trim().notEmpty().withMessage("Full name is required"),
  body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
  body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
  body("phoneNumber").trim().notEmpty().withMessage("Phone number is required"),
  body("role").isIn(["student", "recruiter", "admin"]).withMessage("Invalid role specified"),
  handleValidationErrors,
];

export const loginValidator = [
  body("email").isEmail().withMessage("Please enter a valid email address").normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
  body("role").isIn(["student", "recruiter", "admin"]).withMessage("Invalid role specified"),
  handleValidationErrors,
];

export const jobPostValidator = [
  body("title").trim().notEmpty().withMessage("Job title is required"),
  body("description").trim().notEmpty().withMessage("Job description is required"),
  body("experience").isNumeric().withMessage("Experience in years must be a number"),
  body("salary").isNumeric().withMessage("Salary must be a number"),
  body("location").trim().notEmpty().withMessage("Location is required"),
  body("jobType").trim().notEmpty().withMessage("Job type is required"),
  body("position").isNumeric().withMessage("Number of positions must be a number"),
  body("companyID").isMongoId().withMessage("Invalid company ID reference"),
  handleValidationErrors,
];

export const companyValidator = [
  body("companyName").trim().notEmpty().withMessage("Company name is required"),
  handleValidationErrors,
];
