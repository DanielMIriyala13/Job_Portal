import React, { useEffect, useState } from "react";
import { useParams, useNavigate, NavLink } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Briefcase, MapPin, DollarSign, Clock, CheckCircle, ArrowLeft } from "lucide-react";
import { useSelector } from "react-redux";
import API from "../services/api";

export default function JobDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useSelector((state) => state.auth);

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState("");
  const [applyError, setApplyError] = useState("");
  const [activeTab, setActiveTab] = useState("description");

  useEffect(() => {
    const fetchJobDetails = async () => {
      try {
        const response = await API.get(`/job/get/${id}`);
        if (response.data.success) {
          setJob(response.data.job);
        }
      } catch (error) {
        console.error("Error fetching job details:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchJobDetails();
  }, [id]);

  const handleApply = async () => {
    if (!user) {
      navigate("/login");
      return;
    }
    if (user.role !== "student") {
      setApplyError("Only candidates/job seekers can apply to jobs.");
      return;
    }

    setApplyLoading(true);
    setApplyError("");
    setApplySuccess("");

    try {
      const response = await API.post(`/application/apply/${id}`);
      if (response.data.success) {
        setApplySuccess("Application submitted successfully!");
      }
    } catch (error) {
      setApplyError(error.response?.data?.message || "Failed to submit application.");
    } finally {
      setApplyLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex h-[calc(100vh-80px)] items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4">
        <Card className="max-w-md w-full text-center border-slate-200 shadow p-6 bg-white rounded-2xl">
          <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
          <CardTitle className="text-xl font-bold text-slate-900">Job Not Found</CardTitle>
          <CardDescription className="text-slate-500 mt-2">
            The job listing you are looking for may have expired or been removed.
          </CardDescription>
          <Button onClick={() => navigate("/find-job")} className="mt-6 bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
            Back to Listings
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4">
      <div className="container mx-auto max-w-4xl">
        {/* Back navigation */}
        <button onClick={() => navigate(-1)} className="flex items-center text-sm font-semibold text-slate-500 hover:text-blue-600 mb-6 transition-colors group">
          <ArrowLeft className="h-4 w-4 mr-1.5 group-hover:-translate-x-0.5 transition-transform" /> Back
        </button>

        {/* Job Header Card */}
        <Card className="border-slate-200/80 rounded-2xl bg-white shadow-md overflow-hidden mb-8">
          <CardHeader className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <CardTitle className="text-2xl sm:text-3xl font-extrabold text-slate-900">{job.title}</CardTitle>
                <p className="text-blue-600 font-bold mt-1.5">{job.company?.name || "Independent Recruiter"}</p>
              </div>
              <Badge className="bg-cyan-50 text-cyan-700 border border-cyan-100 text-sm font-semibold px-3 py-1 rounded-full capitalize">
                {job.jobType}
              </Badge>
            </div>

            <div className="flex flex-wrap gap-y-2 gap-x-6 text-sm text-slate-500 mt-6 border-t border-slate-100 pt-6">
              <span className="flex items-center font-medium">
                <MapPin className="h-4 w-4 mr-1.5 text-slate-400" /> {job.location}
              </span>
              <span className="flex items-center font-medium">
                <DollarSign className="h-4 w-4 mr-1.5 text-slate-400" /> ${job.salary.toLocaleString()}/yr
              </span>
              <span className="flex items-center font-medium">
                <Clock className="h-4 w-4 mr-1.5 text-slate-400" /> {job.experience} years experience
              </span>
            </div>
          </CardHeader>
        </Card>

        {/* Tabbed details */}
        <div className="bg-white border border-slate-200/80 rounded-2xl shadow-sm overflow-hidden flex flex-col">
          {/* Tabs header */}
          <div className="flex border-b border-slate-100 bg-slate-50/50">
            <button
              onClick={() => setActiveTab("description")}
              className={`flex-1 py-4 text-center font-bold text-sm border-b-2 transition-all duration-200 ${
                activeTab === "description" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Job Description
            </button>
            <button
              onClick={() => setActiveTab("requirements")}
              className={`flex-1 py-4 text-center font-bold text-sm border-b-2 transition-all duration-200 ${
                activeTab === "requirements" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              Key Requirements
            </button>
            <button
              onClick={() => setActiveTab("company")}
              className={`flex-1 py-4 text-center font-bold text-sm border-b-2 transition-all duration-200 ${
                activeTab === "company" ? "border-blue-600 text-blue-600 bg-white" : "border-transparent text-slate-400 hover:text-slate-600"
              }`}
            >
              About Company
            </button>
          </div>

          {/* Tabs Content */}
          <CardContent className="p-6 md:p-8 flex-grow min-h-60">
            {activeTab === "description" && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 mb-2">Role Overview</h3>
                <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{job.description}</p>
              </div>
            )}

            {activeTab === "requirements" && (
              <div className="space-y-4">
                <h3 className="text-base font-bold text-slate-900 mb-3">What You Need</h3>
                {job.requirements && job.requirements.length > 0 ? (
                  <ul className="space-y-2">
                    {job.requirements.map((req, idx) => (
                      <li key={idx} className="text-sm text-slate-600 flex items-start">
                        <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-2 mr-2.5 flex-shrink-0"></span>
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-slate-500">No specific skills listed.</p>
                )}
              </div>
            )}

            {activeTab === "company" && (
              <div className="space-y-4">
                {job.company ? (
                  <>
                    <h3 className="text-base font-bold text-slate-900 mb-1">{job.company.name}</h3>
                    <p className="text-sm text-slate-600 leading-relaxed">{job.company.description || "No description provided."}</p>
                    <div className="flex flex-col sm:flex-row sm:justify-between text-xs text-slate-500 gap-2 border border-slate-100 bg-slate-50 p-4 rounded-xl mt-4">
                      <span><strong>Headquarters:</strong> {job.company.location || "N/A"}</span>
                      {job.company.website && (
                        <a href={job.company.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-semibold">
                          Visit Company Website
                        </a>
                      )}
                    </div>
                  </>
                ) : (
                  <p className="text-sm text-slate-500">No company details linked to this job.</p>
                )}
              </div>
            )}
          </CardContent>

          {/* Action card footer */}
          <CardFooter className="border-t border-slate-100 bg-slate-50/50 p-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex-grow">
              {applySuccess && (
                <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold bg-green-50 border border-green-100 p-2.5 rounded-xl">
                  <CheckCircle className="h-4 w-4" /> {applySuccess}
                </div>
              )}
              {applyError && (
                <div className="text-xs text-red-600 font-semibold bg-red-50 border border-red-100 p-2.5 rounded-xl">
                  {applyError}
                </div>
              )}
            </div>
            <Button
              onClick={handleApply}
              disabled={applyLoading || applySuccess !== ""}
              className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-6 rounded-xl shadow-md shadow-blue-500/10 transition-all duration-300"
            >
              {applyLoading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
              ) : null}
              {applySuccess ? "Application Submitted" : "Submit Application"}
            </Button>
          </CardFooter>
        </div>

      </div>
    </div>
  );
}
