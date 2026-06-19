import Job from "../models/job.model.js";
import Application from "../models/application.model.js";

export const createJob = async (req, res) => {
  try {
    const {
      title,
      description,
      requirements,
      salary,
      location,
      jobType,
      position,
      companyID,
      experience,
    } = req.body;

    const userID = req.id;

    if (
      !title ||
      !description ||
      !salary ||
      !requirements ||
      !location ||
      !jobType ||
      !position ||
      !companyID ||
      experience === undefined
    ) {
      return res.status(400).json({
        message: "All fields are required",
        success: false,
      });
    }

    const job = await Job.create({
      title,
      description,
      experience,
      requirements: Array.isArray(requirements)
        ? requirements
        : requirements.split(",").map((req) => req.trim()),
      salary: Number(salary),
      location,
      jobType,
      position: Number(position),
      company: companyID,
      createdBy: userID,
    });

    return res.status(201).json({
      message: "New Job Created Successfully",
      success: true,
      job,
    });
  } catch (error) {
    console.error("Error in createJob:", error);
    return res.status(500).json({
      message: error.message || "Something went wrong",
      success: false,
    });
  }
};

export const getAllJob = async (req, res) => {
  try {
    const keyword = req.query.keyword || "";
    const query = {
      $or: [
        { title: { $regex: keyword, $options: "i" } },
        { description: { $regex: keyword, $options: "i" } },
      ],
    };

    const jobs = await Job.find(query)
      .populate({ path: "company" })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      message: "Jobs fetched successfully.",
      success: true,
      jobs,
    });
  } catch (error) {
    console.error("Error in getAllJob:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};

export const getSingleJobByID = async (req, res) => {
  try {
    const job = await Job.findById(req.params.id).populate("company");
    if (!job) {
      return res.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Job fetched successfully.",
      success: true,
      job,
    });
  } catch (error) {
    console.error("Error in getSingleJobByID:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};

export const getAdminJobs = async (req, res) => {
  try {
    const jobs = await Job.find({ createdBy: req.id }).populate("company");
    return res.status(200).json({
      message: "Admin jobs fetched successfully.",
      success: true,
      jobs,
    });
  } catch (error) {
    console.error("Error in getAdminJobs:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};

export const deleteJob = async (req, res) => {
  try {
    const jobId = req.params.id;
    const job = await Job.findByIdAndDelete(jobId);
    if (!job) {
      return res.status(404).json({
        message: "Job not found",
        success: false,
      });
    }

    // Clear applications associated with deleted job
    await Application.deleteMany({ job: jobId });

    return res.status(200).json({
      message: "Job deleted successfully.",
      success: true,
    });
  } catch (error) {
    console.error("Error in deleteJob:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};
