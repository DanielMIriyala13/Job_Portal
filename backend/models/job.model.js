import mongoose, { Schema } from "mongoose";

const jobSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, "Job title is required"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Job description is required"],
    },
    experience: {
      type: Number,
      required: [true, "Experience in years is required"],
    },
    requirements: [
      {
        type: String,
      },
    ],
    salary: {
      type: Number,
      required: [true, "Salary is required"],
    },
    location: {
      type: String,
      required: [true, "Job location is required"],
      trim: true,
    },
    jobType: {
      type: String,
      required: [true, "Job type is required"], // e.g. Full-time, Part-time, Contract, Internship
    },
    position: {
      type: Number,
      required: [true, "Number of open positions is required"],
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: [true, "Company reference is required"],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Job creator reference is required"],
    },
    application: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Application",
      },
    ],
  },
  { timestamps: true }
);

// Indexes for search performance
jobSchema.index({ title: "text", description: "text" });
jobSchema.index({ company: 1 });
jobSchema.index({ createdBy: 1 });

const Job = mongoose.model("Job", jobSchema);
export default Job;
