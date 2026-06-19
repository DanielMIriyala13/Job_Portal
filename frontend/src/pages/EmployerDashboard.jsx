import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Briefcase, Building2, Users, FileText, Plus, CheckCircle, Clock, MapPin, DollarSign, Upload, Eye } from "lucide-react";
import API from "../services/api";

export default function EmployerDashboard() {
  const [activeTab, setActiveTab] = useState("jobs");

  // Data states
  const [companies, setCompanies] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [selectedJobApplicants, setSelectedJobApplicants] = useState(null);

  // Loading states
  const [loadingCompanies, setLoadingCompanies] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Dialog triggers
  const [isCompanyDialogOpen, setIsCompanyDialogOpen] = useState(false);
  const [isJobDialogOpen, setIsJobDialogOpen] = useState(false);
  const [isApplicantsDialogOpen, setIsApplicantsDialogOpen] = useState(false);

  // Action status messages
  const [companySuccess, setCompanySuccess] = useState("");
  const [companyError, setCompanyError] = useState("");
  const [jobSuccess, setJobSuccess] = useState("");
  const [jobError, setJobError] = useState("");

  // New Company form state
  const [companyName, setCompanyName] = useState("");
  const [companyDesc, setCompanyDesc] = useState("");
  const [companySite, setCompanySite] = useState("");
  const [companyLoc, setCompanyLoc] = useState("");
  const [companyLogoFile, setCompanyLogoFile] = useState(null);

  // New Job form state
  const [jobTitle, setJobTitle] = useState("");
  const [jobDesc, setJobDesc] = useState("");
  const [jobExp, setJobExp] = useState("");
  const [jobReqs, setJobReqs] = useState("");
  const [jobSalary, setJobSalary] = useState("");
  const [jobLocation, setJobLocation] = useState("");
  const [jobType, setJobType] = useState("Full-time");
  const [jobPositions, setJobPositions] = useState("1");
  const [jobCompanyId, setJobCompanyId] = useState("");

  const fetchData = async () => {
    try {
      // 1. Fetch Companies
      const compRes = await API.get("/company/get");
      if (compRes.data.success) {
        setCompanies(compRes.data.companies);
      }
    } catch (error) {
      console.error("Error fetching companies:", error);
    } finally {
      setLoadingCompanies(false);
    }

    try {
      // 2. Fetch Jobs
      const jobRes = await API.get("/job/get-admin-jobs");
      if (jobRes.data.success) {
        setJobs(jobRes.data.jobs);
      }
    } catch (error) {
      console.error("Error fetching admin jobs:", error);
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleRegisterCompany = async (e) => {
    e.preventDefault();
    setCompanyError("");
    setCompanySuccess("");

    try {
      // First register company name
      const regRes = await API.post("/company/register", { companyName });
      if (regRes.data.success) {
        const companyId = regRes.data.company._id;

        // If other details or logo are provided, update them
        const formData = new FormData();
        formData.append("name", companyName);
        formData.append("description", companyDesc);
        formData.append("website", companySite);
        formData.append("location", companyLoc);
        if (companyLogoFile) {
          formData.append("file", companyLogoFile);
        }

        const updateRes = await API.put(`/company/update/${companyId}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (updateRes.data.success) {
          setCompanySuccess("Company registered successfully!");
          fetchData();
          // Reset form fields
          setCompanyName("");
          setCompanyDesc("");
          setCompanySite("");
          setCompanyLoc("");
          setCompanyLogoFile(null);
          setTimeout(() => {
            setIsCompanyDialogOpen(false);
            setCompanySuccess("");
          }, 1500);
        }
      }
    } catch (error) {
      setCompanyError(error.response?.data?.message || "Failed to register company.");
    }
  };

  const handlePostJob = async (e) => {
    e.preventDefault();
    setJobError("");
    setJobSuccess("");

    if (!jobCompanyId) {
      setJobError("Please select a company for the job listing.");
      return;
    }

    try {
      const response = await API.post("/job/post", {
        title: jobTitle,
        description: jobDesc,
        experience: Number(jobExp),
        requirements: jobReqs,
        salary: Number(jobSalary),
        location: jobLocation,
        jobType,
        position: Number(jobPositions),
        companyID: jobCompanyId,
      });

      if (response.data.success) {
        setJobSuccess("Job posted successfully!");
        fetchData();
        // Reset form
        setJobTitle("");
        setJobDesc("");
        setJobExp("");
        setJobReqs("");
        setJobSalary("");
        setJobLocation("");
        setJobPositions("1");
        setJobCompanyId("");
        setTimeout(() => {
          setIsJobDialogOpen(false);
          setJobSuccess("");
        }, 1500);
      }
    } catch (error) {
      setJobError(error.response?.data?.message || "Failed to post job.");
    }
  };

  const handleViewApplicants = async (jobId) => {
    try {
      const response = await API.get(`/application/${jobId}/applicants`);
      if (response.data.success) {
        setSelectedJobApplicants(response.data.job);
        setIsApplicantsDialogOpen(true);
      }
    } catch (error) {
      console.error("Error fetching applicants:", error);
    }
  };

  const handleStatusChange = async (appId, newStatus) => {
    try {
      const response = await API.post(`/application/status/${appId}`, { status: newStatus });
      if (response.data.success) {
        // Refresh applicants view
        if (selectedJobApplicants) {
          handleViewApplicants(selectedJobApplicants._id);
        }
      }
    } catch (error) {
      console.error("Failed to update status:", error);
    }
  };

  const totalApplicantsCount = jobs.reduce((sum, job) => sum + (job.application?.length || 0), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4">
      <div className="container mx-auto max-w-6xl">
        
        {/* Dashboard Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">Employer Panel</h1>
            <p className="text-slate-500 mt-1">Manage company profiles, post job openings, and track candidate applications.</p>
          </div>
          
          <div className="flex gap-2.5">
            {/* Register Company Dialog */}
            <Dialog open={isCompanyDialogOpen} onOpenChange={setIsCompanyDialogOpen}>
              <DialogTrigger asChild>
                <Button variant="outline" className="border-blue-200 text-blue-600 hover:bg-blue-50 rounded-xl">
                  <Building2 className="h-4.5 w-4.5 mr-2" /> Add Company
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md rounded-2xl bg-white p-6">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold">Register Company Profile</DialogTitle>
                  <DialogDescription>Setup your company name, location, and info before posting jobs.</DialogDescription>
                </DialogHeader>
                {companySuccess && <div className="p-3 bg-green-50 text-green-600 text-xs font-semibold rounded-xl border border-green-100 mb-3">{companySuccess}</div>}
                {companyError && <div className="p-3 bg-red-50 text-red-600 text-xs font-semibold rounded-xl border border-red-100 mb-3">{companyError}</div>}
                <form onSubmit={handleRegisterCompany} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Company Name</Label>
                    <Input value={companyName} onChange={(e) => setCompanyName(e.target.value)} required placeholder="e.g. TechCorp" className="rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Description</Label>
                    <Textarea value={companyDesc} onChange={(e) => setCompanyDesc(e.target.value)} placeholder="Company mission, values, size..." className="rounded-xl border-slate-200" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Website</Label>
                      <Input value={companySite} onChange={(e) => setCompanySite(e.target.value)} placeholder="https://..." className="rounded-xl border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Location</Label>
                      <Input value={companyLoc} onChange={(e) => setCompanyLoc(e.target.value)} placeholder="San Francisco, CA" className="rounded-xl border-slate-200" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Upload Company Logo (Image)</Label>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-3 text-center bg-slate-50 relative">
                      <input type="file" accept="image/*" onChange={(e) => setCompanyLogoFile(e.target.files[0])} className="absolute inset-0 opacity-0 cursor-pointer" />
                      <Upload className="h-4.5 w-4.5 text-slate-400 mx-auto mb-1" />
                      <p className="text-3xs text-slate-500 font-medium">{companyLogoFile ? companyLogoFile.name : "Select or drag file"}</p>
                    </div>
                  </div>
                  <DialogFooter className="pt-4 gap-2">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">Register Company</Button>
                    <Button type="button" onClick={() => setIsCompanyDialogOpen(false)} variant="outline" className="border-slate-200 text-slate-600 rounded-xl">Cancel</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>

            {/* Post Job Dialog */}
            <Dialog open={isJobDialogOpen} onOpenChange={setIsJobDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-md shadow-blue-500/10">
                  <Plus className="h-4.5 w-4.5 mr-2" /> Post a Job
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg rounded-2xl bg-white p-6">
                <DialogHeader>
                  <DialogTitle className="text-lg font-bold">Post New Job Listing</DialogTitle>
                  <DialogDescription>Fill out details to list a job under a registered company profile.</DialogDescription>
                </DialogHeader>
                {jobSuccess && <div className="p-3 bg-green-50 text-green-600 text-xs font-semibold rounded-xl border border-green-100 mb-3">{jobSuccess}</div>}
                {jobError && <div className="p-3 bg-red-50 text-red-600 text-xs font-semibold rounded-xl border border-red-100 mb-3">{jobError}</div>}
                
                <form onSubmit={handlePostJob} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Job Title</Label>
                      <Input value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} required placeholder="e.g. React Developer" className="rounded-xl border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Link to Company</Label>
                      <Select onValueChange={setJobCompanyId} value={jobCompanyId}>
                        <SelectTrigger className="rounded-xl border-slate-200">
                          <SelectValue placeholder="Select Company" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          {companies.map((comp) => (
                            <SelectItem key={comp._id} value={comp._id}>
                              {comp.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Job Description</Label>
                    <Textarea value={jobDesc} onChange={(e) => setJobDesc(e.target.value)} required placeholder="Summarize role requirements, benefits, and schedule..." className="rounded-xl border-slate-200" />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Experience Required (Years)</Label>
                      <Input type="number" min="0" value={jobExp} onChange={(e) => setJobExp(e.target.value)} required placeholder="3" className="rounded-xl border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Salary (USD/Year)</Label>
                      <Input type="number" value={jobSalary} onChange={(e) => setJobSalary(e.target.value)} required placeholder="120000" className="rounded-xl border-slate-200" />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Location</Label>
                      <Input value={jobLocation} onChange={(e) => setJobLocation(e.target.value)} required placeholder="San Francisco, CA or Remote" className="rounded-xl border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Job Type</Label>
                      <Select onValueChange={setJobType} value={jobType}>
                        <SelectTrigger className="rounded-xl border-slate-200">
                          <SelectValue placeholder="Job Type" />
                        </SelectTrigger>
                        <SelectContent className="bg-white">
                          <SelectItem value="Full-time">Full-time</SelectItem>
                          <SelectItem value="Part-time">Part-time</SelectItem>
                          <SelectItem value="Contract">Contract</SelectItem>
                          <SelectItem value="Internship">Internship</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Open Positions</Label>
                      <Input type="number" min="1" value={jobPositions} onChange={(e) => setJobPositions(e.target.value)} required className="rounded-xl border-slate-200" />
                    </div>
                    <div className="space-y-1.5">
                      <Label className="text-xs font-semibold text-slate-700">Key Requirements (Comma-separated)</Label>
                      <Input value={jobReqs} onChange={(e) => setJobReqs(e.target.value)} placeholder="React, Redux, Node.js" className="rounded-xl border-slate-200" />
                    </div>
                  </div>

                  <DialogFooter className="pt-4 gap-2">
                    <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white rounded-xl">Publish Listing</Button>
                    <Button type="button" onClick={() => setIsJobDialogOpen(false)} variant="outline" className="border-slate-200 text-slate-600 rounded-xl">Cancel</Button>
                  </DialogFooter>
                </form>
              </DialogContent>
            </Dialog>
          </div>
        </div>

        {/* Metric Cards Row */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="border-slate-200 bg-white rounded-2xl shadow-sm flex items-center p-6 space-x-4">
            <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Jobs Posted</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{loadingJobs ? "..." : jobs.length}</h3>
            </div>
          </Card>
          <Card className="border-slate-200 bg-white rounded-2xl shadow-sm flex items-center p-6 space-x-4">
            <div className="bg-violet-50 text-violet-600 p-3.5 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Candidates Applied</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{loadingJobs ? "..." : totalApplicantsCount}</h3>
            </div>
          </Card>
          <Card className="border-slate-200 bg-white rounded-2xl shadow-sm flex items-center p-6 space-x-4">
            <div className="bg-cyan-50 text-cyan-600 p-3.5 rounded-xl">
              <Building2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Registered Companies</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{loadingCompanies ? "..." : companies.length}</h3>
            </div>
          </Card>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 mb-6 bg-white p-1 rounded-xl shadow-sm max-w-xs border">
          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex-1 py-2 text-center rounded-lg font-bold text-xs transition-all ${
              activeTab === "jobs" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Manage Jobs
          </button>
          <button
            onClick={() => setActiveTab("companies")}
            className={`flex-1 py-2 text-center rounded-lg font-bold text-xs transition-all ${
              activeTab === "companies" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Companies
          </button>
        </div>

        {/* Tab Contents */}
        {activeTab === "jobs" ? (
          <Card className="border-slate-200/80 bg-white rounded-2xl shadow-sm overflow-hidden">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">Job Listings</CardTitle>
              <CardDescription>View, track applicants, or deactivate job postings.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loadingJobs ? (
                <div className="p-8 text-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mx-auto"></div></div>
              ) : jobs.length === 0 ? (
                <div className="p-12 text-center">
                  <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No jobs posted yet.</p>
                  <p className="text-xs text-slate-400 mt-1 mb-4">Click 'Post a Job' at the top to publish your first listing.</p>
                </div>
              ) : (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-2xs font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Role Title</th>
                        <th className="py-4 px-6">Company</th>
                        <th className="py-4 px-6">Open Positions</th>
                        <th className="py-4 px-6">Applications Received</th>
                        <th className="py-4 px-6 text-right">Applicants</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {jobs.map((job) => (
                        <tr key={job._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-950">{job.title}</td>
                          <td className="py-4 px-6 text-slate-500">{job.company?.name || "N/A"}</td>
                          <td className="py-4 px-6 text-slate-500">{job.position}</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex px-2 py-0.5 rounded-full text-2xs font-bold bg-blue-50 text-blue-700 border border-blue-100">
                              {job.application?.length || 0}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <Button size="sm" onClick={() => handleViewApplicants(job._id)} variant="ghost" className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 rounded-lg text-xs font-bold">
                              <Eye className="h-4 w-4 mr-1" /> View Applicants
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        ) : (
          <Card className="border-slate-200/80 bg-white rounded-2xl shadow-sm overflow-hidden">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">Registered Companies</CardTitle>
              <CardDescription>Manage profiles for companies linked to your account.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loadingCompanies ? (
                <div className="p-8 text-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mx-auto"></div></div>
              ) : companies.length === 0 ? (
                <div className="p-12 text-center">
                  <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No companies registered yet.</p>
                  <p className="text-xs text-slate-400 mt-1">Register a company profile first to start publishing jobs.</p>
                </div>
              ) : (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-2xs font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Company Name</th>
                        <th className="py-4 px-6">Location</th>
                        <th className="py-4 px-6">Website</th>
                        <th className="py-4 px-6 text-right">Logo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {companies.map((comp) => (
                        <tr key={comp._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-950">{comp.name}</td>
                          <td className="py-4 px-6 text-slate-500">{comp.location || "N/A"}</td>
                          <td className="py-4 px-6 text-blue-600 text-xs font-semibold">
                            {comp.website ? <a href={comp.website} target="_blank" rel="noreferrer" className="hover:underline">{comp.website}</a> : "N/A"}
                          </td>
                          <td className="py-4 px-6 text-right">
                            {comp.logo ? (
                              <img src={`http://localhost:5000${comp.logo}`} alt="logo" className="h-8 w-8 rounded object-cover ml-auto border" />
                            ) : (
                              <span className="text-slate-400 text-xs italic">No logo</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* View Applicants Dialog */}
        <Dialog open={isApplicantsDialogOpen} onOpenChange={setIsApplicantsDialogOpen}>
          <DialogContent className="max-w-3xl rounded-2xl bg-white p-6">
            <DialogHeader className="border-b border-slate-100 pb-4 mb-4">
              <DialogTitle className="text-lg font-bold text-slate-900">
                Applicants: {selectedJobApplicants?.title}
              </DialogTitle>
              <DialogDescription>
                Review submissions and update application status (Shortlist/Reject).
              </DialogDescription>
            </DialogHeader>

            {selectedJobApplicants?.application && selectedJobApplicants.application.length === 0 ? (
              <div className="p-8 text-center">
                <Users className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                <p className="text-sm font-bold text-slate-700">No applicants yet.</p>
              </div>
            ) : (
              <ScrollArea className="h-96 pr-2">
                <div className="space-y-4">
                  {selectedJobApplicants?.application?.map((app) => (
                    <div key={app._id} className="p-4 border border-slate-200 rounded-xl bg-slate-50 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                      <div>
                        <h4 className="font-bold text-slate-900 text-sm">{app.applicant?.fullName}</h4>
                        <p className="text-xs text-slate-500">{app.applicant?.email} • {app.applicant?.phoneNumber}</p>
                        <p className="text-2xs text-slate-400 mt-1 italic">
                          Bio: {app.applicant?.profile?.bio || "No bio added."}
                        </p>
                        {app.applicant?.profile?.resume && (
                          <a href={`http://localhost:5000${app.applicant.profile.resume}`} target="_blank" rel="noreferrer" className="inline-flex items-center text-xs text-blue-600 hover:underline font-bold mt-2 bg-blue-50/50 p-1.5 rounded border border-blue-100">
                            <FileText className="h-4 w-4 mr-1" /> View Resume File
                          </a>
                        )}
                      </div>

                      <div className="flex items-center space-x-2.5">
                        <span className="text-xs text-slate-400 font-semibold">Status:</span>
                        <Select
                          defaultValue={app.status}
                          onValueChange={(val) => handleStatusChange(app._id, val)}
                        >
                          <SelectTrigger className="w-28 rounded-lg bg-white border-slate-200 text-xs font-bold capitalize">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="bg-white text-xs">
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="accepted">Accepted</SelectItem>
                            <SelectItem value="rejected">Rejected</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  ))}
                </div>
              </ScrollArea>
            )}
            <DialogFooter className="border-t border-slate-100 pt-4">
              <Button onClick={() => setIsApplicantsDialogOpen(false)} className="bg-slate-900 text-white hover:bg-slate-800 rounded-xl">Close</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

      </div>
    </div>
  );
}
