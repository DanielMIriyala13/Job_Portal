import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Briefcase, MapPin, DollarSign, Clock, Search, CheckCircle, ChevronRight, X } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import { setAllJobs, setSearchKeyword } from "../features/jobSlice";
import API from "../services/api";

export default function FindJobs() {
  const { allJobs, searchKeyword } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [localSearch, setLocalSearch] = useState(searchKeyword);
  const [selectedJob, setSelectedJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState(false);
  const [applySuccess, setApplySuccess] = useState("");
  const [applyError, setApplyError] = useState("");

  // Filters state
  const [jobTypeFilter, setJobTypeFilter] = useState("all");
  const [experienceFilter, setExperienceFilter] = useState("all");

  const fetchJobs = async (searchVal = "") => {
    setLoading(true);
    try {
      const response = await API.get(`/job/get?keyword=${searchVal}`);
      if (response.data.success) {
        dispatch(setAllJobs(response.data.jobs));
        if (response.data.jobs.length > 0) {
          setSelectedJob(response.data.jobs[0]);
        } else {
          setSelectedJob(null);
        }
      }
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs(searchKeyword);
  }, [searchKeyword]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    dispatch(setSearchKeyword(localSearch));
  };

  const handleApply = async (jobId) => {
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
      const response = await API.post(`/application/apply/${jobId}`);
      if (response.data.success) {
        setApplySuccess("Application submitted successfully!");
        // Auto clear success message
        setTimeout(() => setApplySuccess(""), 3000);
      }
    } catch (error) {
      setApplyError(error.response?.data?.message || "Failed to apply.");
    } finally {
      setApplyLoading(false);
    }
  };

  // Filter logic
  const filteredJobs = allJobs.filter((job) => {
    const matchesType = jobTypeFilter === "all" || job.jobType.toLowerCase() === jobTypeFilter.toLowerCase();
    const matchesExp =
      experienceFilter === "all" ||
      (experienceFilter === "entry" && job.experience <= 2) ||
      (experienceFilter === "mid" && job.experience > 2 && job.experience <= 5) ||
      (experienceFilter === "senior" && job.experience > 5);

    return matchesType && matchesExp;
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <main className="flex-grow container mx-auto px-4 py-8 max-w-7xl">
        
        {/* Search Bar Row */}
        <div className="mb-8 bg-white border border-slate-200/80 p-4 rounded-2xl shadow-sm">
          <form onSubmit={handleSearchSubmit} className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-grow flex items-center">
              <Search className="absolute left-3.5 h-5 w-5 text-slate-400" />
              <Input
                type="text"
                placeholder="Search jobs by title, company, description..."
                value={localSearch}
                onChange={(e) => setLocalSearch(e.target.value)}
                className="pl-11 rounded-xl border-slate-200 focus-visible:ring-blue-500 font-medium py-6"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch("");
                    dispatch(setSearchKeyword(""));
                  }}
                  className="absolute right-3 p-1 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>
            <Button type="submit" className="bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl px-8 py-6 shadow-md shadow-blue-500/10">
              Search
            </Button>
          </form>
        </div>

        {/* Layout: Sidebar filters & Split panes */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Filters Column */}
          <aside className="lg:col-span-3 space-y-6">
            <Card className="border-slate-200/80 rounded-2xl p-4 bg-white shadow-sm">
              <CardHeader className="p-0 pb-4 border-b border-slate-100 mb-4">
                <CardTitle className="text-base font-bold text-slate-900">Filters</CardTitle>
              </CardHeader>
              <CardContent className="p-0 space-y-5">
                {/* Job Type Filter */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Job Type</h4>
                  <div className="flex flex-col gap-1.5">
                    {["all", "Full-time", "Part-time", "Contract", "Internship"].map((type) => (
                      <label key={type} className="flex items-center space-x-2 text-sm font-medium text-slate-600 cursor-pointer">
                        <input
                          type="radio"
                          name="jobType"
                          checked={jobTypeFilter.toLowerCase() === type.toLowerCase()}
                          onChange={() => setJobTypeFilter(type)}
                          className="rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                        />
                        <span>{type === "all" ? "All Types" : type}</span>
                      </label>
                    ))}
                  </div>
                </div>

                {/* Experience Level Filter */}
                <div className="space-y-2">
                  <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Experience</h4>
                  <div className="flex flex-col gap-1.5">
                    {[
                      { label: "All Experience", value: "all" },
                      { label: "Entry Level (0-2 yrs)", value: "entry" },
                      { label: "Mid Level (3-5 yrs)", value: "mid" },
                      { label: "Senior Level (5+ yrs)", value: "senior" },
                    ].map((exp) => (
                      <label key={exp.value} className="flex items-center space-x-2 text-sm font-medium text-slate-600 cursor-pointer">
                        <input
                          type="radio"
                          name="experience"
                          checked={experienceFilter === exp.value}
                          onChange={() => setExperienceFilter(exp.value)}
                          className="rounded text-blue-600 focus:ring-blue-500 border-slate-300"
                        />
                        <span>{exp.label}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </aside>

          {/* Job List & Preview Column */}
          <div className="lg:col-span-9 grid grid-cols-1 md:grid-cols-5 gap-6">
            
            {/* Job List Pane */}
            <div className="md:col-span-2 space-y-4">
              <h2 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-2">Job Openings ({filteredJobs.length})</h2>
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((v) => (
                    <Card key={v} className="animate-pulse h-36 bg-slate-200 border-0 rounded-2xl"></Card>
                  ))}
                </div>
              ) : filteredJobs.length === 0 ? (
                <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl">
                  <Briefcase className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No jobs found matching filters.</p>
                </div>
              ) : (
                <ScrollArea className="h-[calc(100vh-280px)] pr-2">
                  <div className="space-y-3.5">
                    {filteredJobs.map((job) => (
                      <div
                        key={job._id}
                        onClick={() => {
                          setSelectedJob(job);
                          setApplySuccess("");
                          setApplyError("");
                        }}
                        className={`p-4 border rounded-2xl cursor-pointer transition-all duration-200 bg-white ${
                          selectedJob?._id === job._id
                            ? "border-blue-600 shadow-md ring-1 ring-blue-500/20"
                            : "border-slate-200/80 hover:border-slate-300 hover:shadow"
                        }`}
                      >
                        <span className="inline-flex px-2 py-0.5 rounded-full text-3xs font-semibold bg-blue-50 text-blue-700 capitalize border border-blue-100">
                          {job.jobType}
                        </span>
                        <h3 className="font-bold text-slate-900 text-sm mt-2 line-clamp-1">{job.title}</h3>
                        <p className="text-2xs text-slate-500 mt-0.5">{job.company?.name || "Independent Recruiter"}</p>
                        
                        <div className="flex items-center text-3xs text-slate-400 gap-3 mt-3">
                          <span className="flex items-center"><MapPin className="h-3 w-3 mr-0.5" /> {job.location}</span>
                          <span className="flex items-center"><DollarSign className="h-3 w-3 mr-0.5" /> ${job.salary.toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              )}
            </div>

            {/* Job Details Pane */}
            <div className="md:col-span-3">
              {selectedJob ? (
                <Card className="border-slate-200/80 rounded-2xl bg-white shadow-md h-[calc(100vh-240px)] flex flex-col justify-between overflow-hidden sticky top-24">
                  <div>
                    <CardHeader className="border-b border-slate-100 pb-5">
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-xl font-extrabold text-slate-900">{selectedJob.title}</CardTitle>
                          <CardDescription className="text-xs text-blue-600 font-semibold mt-1">
                            {selectedJob.company?.name}
                          </CardDescription>
                        </div>
                        <span className="inline-flex px-3 py-1 rounded-full text-xs font-semibold bg-violet-50 text-violet-700 border border-violet-100 capitalize">
                          {selectedJob.jobType}
                        </span>
                      </div>
                      
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-slate-500 mt-4">
                        <span className="flex items-center font-medium"><MapPin className="h-4 w-4 mr-1 text-slate-400" /> {selectedJob.location}</span>
                        <span className="flex items-center font-medium"><DollarSign className="h-4 w-4 mr-1 text-slate-400" /> ${selectedJob.salary.toLocaleString()}/yr</span>
                        <span className="flex items-center font-medium"><Clock className="h-4 w-4 mr-1 text-slate-400" /> {selectedJob.experience} years exp</span>
                      </div>
                    </CardHeader>

                    <ScrollArea className="h-[calc(100vh-460px)] px-6 py-4">
                      <div className="space-y-6 pr-2">
                        {/* Description */}
                        <div>
                          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Job Description</h4>
                          <p className="text-sm text-slate-600 leading-relaxed whitespace-pre-wrap">{selectedJob.description}</p>
                        </div>

                        {/* Requirements */}
                        {selectedJob.requirements && selectedJob.requirements.length > 0 && (
                          <div>
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Requirements</h4>
                            <ul className="space-y-1.5">
                              {selectedJob.requirements.map((req, idx) => (
                                <li key={idx} className="text-sm text-slate-600 flex items-start">
                                  <span className="h-1.5 w-1.5 rounded-full bg-blue-500 mt-2 mr-2 flex-shrink-0"></span>
                                  <span>{req}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Company Details */}
                        {selectedJob.company && (
                          <div className="border-t border-slate-100 pt-4">
                            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">About Company</h4>
                            <p className="text-sm text-slate-600 leading-relaxed">{selectedJob.company.description || "No description provided."}</p>
                            <div className="flex items-center justify-between text-xs text-slate-500 mt-3 bg-slate-50 p-3 rounded-xl border border-slate-100">
                              <span><strong>Location:</strong> {selectedJob.company.location || "N/A"}</span>
                              {selectedJob.company.website && (
                                <a href={selectedJob.company.website} target="_blank" rel="noreferrer" className="text-blue-600 hover:underline font-semibold">
                                  Visit Website
                                </a>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </ScrollArea>
                  </div>

                  {/* Footer Actions */}
                  <CardFooter className="border-t border-slate-100 bg-slate-50/50 p-4 flex flex-col items-stretch space-y-2">
                    {applySuccess && (
                      <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold bg-green-50 border border-green-100 p-2.5 rounded-xl mb-1">
                        <CheckCircle className="h-4 w-4" /> {applySuccess}
                      </div>
                    )}
                    {applyError && (
                      <div className="text-xs text-red-600 font-semibold bg-red-50 border border-red-100 p-2.5 rounded-xl mb-1">
                        {applyError}
                      </div>
                    )}

                    <div className="flex space-x-3">
                      <Button
                        onClick={() => handleApply(selectedJob._id)}
                        disabled={applyLoading}
                        className="flex-grow bg-blue-600 hover:bg-blue-700 text-white py-6 rounded-xl font-bold transition-all duration-300 shadow-md shadow-blue-500/10"
                      >
                        {applyLoading ? (
                          <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                        ) : null}
                        Apply Now
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => navigate(`/job/${selectedJob._id}`)}
                        className="border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl px-4 py-6"
                      >
                        Full Details <ChevronRight className="ml-1 h-4 w-4" />
                      </Button>
                    </div>
                  </CardFooter>
                </Card>
              ) : (
                <div className="h-full flex items-center justify-center bg-white border border-slate-200 rounded-2xl shadow-sm text-center p-8">
                  <div>
                    <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                    <h3 className="text-lg font-bold text-slate-700">No Job Selected</h3>
                    <p className="text-sm text-slate-400 mt-1">Select a job from the listing to view details here.</p>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>

      </main>
    </div>
  );
}
