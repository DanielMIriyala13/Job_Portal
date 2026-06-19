import mongoose, { Schema } from "mongoose";

const companySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, "Company name is required"],
      unique: true,
      trim: true,
    },
    description: {
      type: String,
      default: "",
    },
    website: {
      type: String,
      default: "",
    },
    location: {
      type: String,
      default: "",
    },
    logo: {
      type: String, // URL/Path to logo image
      default: "",
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "Company owner (userId) is required"],
    },
  },
  { timestamps: true }
);

companySchema.index({ name: 1 });

const Company = mongoose.model("Company", companySchema);
export default Company;
