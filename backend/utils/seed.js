import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import User from "../models/user.model.js";
import Company from "../models/company.model.js";
import Job from "../models/job.model.js";
import Application from "../models/application.model.js";

dotenv.config();

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/jobportal_pro";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB for seeding...");

    // Clear existing data
    await User.deleteMany();
    await Company.deleteMany();
    await Job.deleteMany();
    await Application.deleteMany();
    console.log("Cleared existing data.");

    // Create Hashed Password
    const hashedPassword = await bcrypt.hash("123456", 10);

    // 1. Create Users
    const users = await User.create([
      {
        fullName: "System Administrator",
        email: "admin@jobportal.pro",
        password: hashedPassword,
        phoneNumber: "0000000000",
        role: "admin",
        profile: { bio: "Main system administrator account" }
      },
      {
        fullName: "Alice Recruiter",
        email: "recruiter@jobportal.pro",
        password: hashedPassword,
        phoneNumber: "1111111111",
        role: "recruiter",
        profile: { bio: "Lead hiring manager at TechCorp" }
      },
      {
        fullName: "Bob Seeker",
        email: "seeker@jobportal.pro",
        password: hashedPassword,
        phoneNumber: "2222222222",
        role: "student",
        profile: {
          bio: "Passionate full-stack developer looking for entry-level work",
          skills: ["React.js", "Node.js", "Express.js", "Tailwind CSS", "MongoDB"]
        }
      }
    ]);

    const adminUser = users[0];
    const recruiterUser = users[1];
    const seekerUser = users[2];

    console.log("Users seeded successfully.");

    // 2. Create Companies
    const companies = await Company.create([
      {
        name: "TechCorp Inc.",
        description: "A leading global innovation and software services company.",
        website: "https://techcorp.example.com",
        location: "San Francisco, CA",
        logo: "https://images.unsplash.com/photo-1549923746-c502d488b3ea?q=80&w=200&auto=format&fit=crop",
        userId: recruiterUser._id
      },
      {
        name: "DesignWave Co.",
        description: "Modern digital agency specializing in UI/UX and product designs.",
        website: "https://designwave.example.com",
        location: "New York, NY",
        logo: "https://images.unsplash.com/photo-1572021335469-31706a17aaef?q=80&w=200&auto=format&fit=crop",
        userId: recruiterUser._id
      }
    ]);

    const techCorp = companies[0];
    const designWave = companies[1];

    console.log("Companies seeded successfully.");

    // 3. Create Jobs
    const jobs = await Job.create([
      {
        title: "Senior React Developer",
        description: "We are looking for a Senior React Developer to join our core team. You will be responsible for creating highly interactive web applications, component architecture, and driving frontend standards.",
        experience: 5,
        requirements: ["React.js", "Redux Toolkit", "Tailwind CSS", "REST APIs"],
        salary: 140000,
        location: "San Francisco, CA",
        jobType: "Full-time",
        position: 2,
        company: techCorp._id,
        createdBy: recruiterUser._id
      },
      {
        title: "Node.js Backend Engineer",
        description: "Seeking a back-end professional to architect scalable RESTful APIs, manage databases, and establish micro-integrations using Express, Mongoose, and AWS.",
        experience: 3,
        requirements: ["Node.js", "Express.js", "MongoDB", "Mongoose", "JWT"],
        salary: 110000,
        location: "Remote",
        jobType: "Full-time",
        position: 1,
        company: techCorp._id,
        createdBy: recruiterUser._id
      },
      {
        title: "UI/UX Designer",
        description: "Join DesignWave to craft interfaces, user experiences, wireframes, and prototypes for mobile and web platforms. Experience in Figma is required.",
        experience: 2,
        requirements: ["Figma", "Sketch", "Prototyping", "UX Research"],
        salary: 95000,
        location: "New York, NY",
        jobType: "Contract",
        position: 1,
        company: designWave._id,
        createdBy: recruiterUser._id
      }
    ]);

    console.log("Jobs seeded successfully.");

    // 4. Create an Application as example
    const application = await Application.create({
      job: jobs[0]._id, // Senior React Developer
      applicant: seekerUser._id,
      status: "pending"
    });

    // Update job application array
    jobs[0].application.push(application._id);
    await jobs[0].save();

    console.log("Job Applications seeded successfully.");

    console.log("Database Seed completed successfully!");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
};

seedDB();
