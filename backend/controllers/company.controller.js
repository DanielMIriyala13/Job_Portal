import Company from "../models/company.model.js";

export const registerCompany = async (req, res) => {
  try {
    const { companyName } = req.body;
    if (!companyName) {
      return res.status(400).json({
        message: "Company name is required",
        success: false,
      });
    }

    const existingCompany = await Company.findOne({ name: companyName });
    if (existingCompany) {
      return res.status(400).json({
        message: "A company with this name is already registered.",
        success: false,
      });
    }

    const company = new Company({
      name: companyName,
      userId: req.id,
    });

    await company.save();

    return res.status(201).json({
      message: "Company registered successfully.",
      success: true,
      company,
    });
  } catch (error) {
    console.error("Error in registerCompany:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};

export const getCompany = async (req, res) => {
  try {
    const userId = req.id;
    // Fix: query using schema-matching field 'userId' instead of 'userID'
    const companies = await Company.find({ userId });

    return res.status(200).json({
      message: "Companies fetched successfully.",
      success: true,
      companies,
    });
  } catch (error) {
    console.error("Error in getCompany:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};

export const getCompanyByID = async (req, res) => {
  try {
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({
        message: "Company not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Company fetched successfully.",
      success: true,
      company,
    });
  } catch (error) {
    console.error("Error in getCompanyByID:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};

export const updateCompany = async (req, res) => {
  try {
    const { name, description, website, location } = req.body;
    const file = req.file;

    const updateData = {
      name,
      description,
      website,
      location,
    };

    if (file) {
      updateData.logo = `/uploads/${file.filename}`;
    }

    const company = await Company.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true }
    );

    if (!company) {
      return res.status(404).json({
        message: "Company not found",
        success: false,
      });
    }

    return res.status(200).json({
      message: "Company updated successfully.",
      success: true,
      company,
    });
  } catch (error) {
    console.error("Error in updateCompany:", error);
    return res.status(500).json({
      message: "Internal server error occurred.",
      success: false,
    });
  }
};
