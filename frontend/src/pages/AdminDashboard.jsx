import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Shield, Users, Briefcase, UserX, Trash2, CheckCircle, Ban } from "lucide-react";
import API from "../services/api";

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState("users");

  // Data states
  const [users, setUsers] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  const [loadingJobs, setLoadingJobs] = useState(true);

  // Status message
  const [message, setMessage] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const fetchData = async () => {
    try {
      // 1. Fetch Users
      const userRes = await API.get("/auth/admin/users");
      if (userRes.data.success) {
        setUsers(userRes.data.users);
      }
    } catch (error) {
      console.error("Error fetching admin users:", error);
    } finally {
      setLoadingUsers(false);
    }

    try {
      // 2. Fetch All Jobs (Admin can view all jobs using the public /job/get route)
      const jobRes = await API.get("/job/get");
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

  const handleToggleBlock = async (userId) => {
    setMessage("");
    setErrorMsg("");
    try {
      const response = await API.put(`/auth/admin/user/block/${userId}`);
      if (response.data.success) {
        setMessage(response.data.message);
        fetchData();
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Failed to toggle user block status.");
      setTimeout(() => setErrorMsg(""), 3000);
    }
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm("Are you sure you want to delete this job listing? This will also remove any candidate submissions.")) {
      return;
    }
    setMessage("");
    setErrorMsg("");

    try {
      const response = await API.delete(`/job/delete/${jobId}`);
      if (response.data.success) {
        setMessage("Job deleted successfully.");
        fetchData();
        setTimeout(() => setMessage(""), 3000);
      }
    } catch (error) {
      setErrorMsg(error.response?.data?.message || "Failed to delete job.");
      setTimeout(() => setErrorMsg(""), 3000);
    }
  };

  const blockedUsersCount = users.filter((u) => u.isBlocked).length;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4">
      <div className="container mx-auto max-w-6xl">
        
        {/* Admin Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <div className="bg-red-50 text-red-600 p-2 rounded-xl">
              <Shield className="h-6 w-6" />
            </div>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">System Admin Control Center</h1>
          </div>
          <p className="text-slate-500">Monitor platform metrics, manage user bans, and moderate job posts.</p>
        </div>

        {/* Global Feedback Banner */}
        {message && (
          <div className="mb-6 p-4 rounded-xl bg-green-50 text-green-600 font-semibold border border-green-100 flex items-center gap-2 text-sm">
            <CheckCircle className="h-4.5 w-4.5" /> {message}
          </div>
        )}
        {errorMsg && (
          <div className="mb-6 p-4 rounded-xl bg-red-50 text-red-600 font-semibold border border-red-100 flex items-center gap-2 text-sm">
            <Ban className="h-4.5 w-4.5" /> {errorMsg}
          </div>
        )}

        {/* Admin Stats Rows */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
          <Card className="border-slate-200 bg-white rounded-2xl shadow-sm flex items-center p-6 space-x-4">
            <div className="bg-blue-50 text-blue-600 p-3.5 rounded-xl">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Registered Accounts</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{loadingUsers ? "..." : users.length}</h3>
            </div>
          </Card>
          <Card className="border-slate-200 bg-white rounded-2xl shadow-sm flex items-center p-6 space-x-4">
            <div className="bg-violet-50 text-violet-600 p-3.5 rounded-xl">
              <Briefcase className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Active Jobs</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{loadingJobs ? "..." : jobs.length}</h3>
            </div>
          </Card>
          <Card className="border-slate-200 bg-white rounded-2xl shadow-sm flex items-center p-6 space-x-4">
            <div className="bg-red-50 text-red-600 p-3.5 rounded-xl">
              <UserX className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Suspended/Blocked Users</p>
              <h3 className="text-3xl font-extrabold text-slate-900 mt-1">{loadingUsers ? "..." : blockedUsersCount}</h3>
            </div>
          </Card>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-slate-200 mb-6 bg-white p-1 rounded-xl shadow-sm max-w-xs border">
          <button
            onClick={() => setActiveTab("users")}
            className={`flex-1 py-2 text-center rounded-lg font-bold text-xs transition-all ${
              activeTab === "users" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Manage Users
          </button>
          <button
            onClick={() => setActiveTab("jobs")}
            className={`flex-1 py-2 text-center rounded-lg font-bold text-xs transition-all ${
              activeTab === "jobs" ? "bg-blue-600 text-white shadow" : "text-slate-400 hover:text-slate-600"
            }`}
          >
            Manage Jobs
          </button>
        </div>

        {/* Tab content boards */}
        {activeTab === "users" ? (
          <Card className="border-slate-200/80 bg-white rounded-2xl shadow-sm overflow-hidden">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">Registered Platform Users</CardTitle>
              <CardDescription>View candidate and employer accounts, or restrict logins by toggling ban states.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loadingUsers ? (
                <div className="p-8 text-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mx-auto"></div></div>
              ) : users.length === 0 ? (
                <div className="p-12 text-center text-slate-400">No users found.</div>
              ) : (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-2xs font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Name</th>
                        <th className="py-4 px-6">Email</th>
                        <th className="py-4 px-6">Phone Number</th>
                        <th className="py-4 px-6">Role</th>
                        <th className="py-4 px-6">Status</th>
                        <th className="py-4 px-6 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {users.map((item) => (
                        <tr key={item._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-950">{item.fullName}</td>
                          <td className="py-4 px-6 text-slate-500">{item.email}</td>
                          <td className="py-4 px-6 text-slate-400 text-xs">{item.phoneNumber}</td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex px-2 py-0.5 rounded text-3xs font-bold capitalize border ${
                              item.role === "admin" ? "bg-red-50 text-red-700 border-red-100" :
                              item.role === "recruiter" ? "bg-violet-50 text-violet-700 border-violet-100" :
                              "bg-blue-50 text-blue-700 border-blue-100"
                            }`}>
                              {item.role === "student" ? "Job Seeker" : item.role}
                            </span>
                          </td>
                          <td className="py-4 px-6">
                            {item.isBlocked ? (
                              <span className="inline-flex items-center gap-1 text-2xs font-bold text-red-600 bg-red-50 border border-red-100 px-2 py-0.5 rounded">
                                Blocked
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-2xs font-bold text-green-600 bg-green-50 border border-green-100 px-2 py-0.5 rounded">
                                Active
                              </span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-right">
                            {item.role !== "admin" ? (
                              <Button
                                size="sm"
                                onClick={() => handleToggleBlock(item._id)}
                                variant="ghost"
                                className={`rounded-lg text-xs font-bold ${
                                  item.isBlocked
                                    ? "text-green-600 hover:text-green-700 hover:bg-green-50"
                                    : "text-red-600 hover:text-red-700 hover:bg-red-50"
                                }`}
                              >
                                {item.isBlocked ? "Unblock Account" : "Suspend Account"}
                              </Button>
                            ) : (
                              <span className="text-2xs text-slate-400 italic pr-4">Protected</span>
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
        ) : (
          <Card className="border-slate-200/80 bg-white rounded-2xl shadow-sm overflow-hidden">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-base font-bold text-slate-900">Moderated Listings</CardTitle>
              <CardDescription>De-list jobs from the platform to maintain content policies.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loadingJobs ? (
                <div className="p-8 text-center"><div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mx-auto"></div></div>
              ) : jobs.length === 0 ? (
                <div className="p-12 text-center text-slate-400">No active job listings found.</div>
              ) : (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-2xs font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Job Role</th>
                        <th className="py-4 px-6">Company</th>
                        <th className="py-4 px-6">Location</th>
                        <th className="py-4 px-6">Job Type</th>
                        <th className="py-4 px-6 text-right">Moderate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {jobs.map((job) => (
                        <tr key={job._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-950">{job.title}</td>
                          <td className="py-4 px-6 text-slate-500">{job.company?.name || "N/A"}</td>
                          <td className="py-4 px-6 text-slate-400 text-xs">{job.location}</td>
                          <td className="py-4 px-6">
                            <span className="inline-flex px-2 py-0.5 rounded text-2xs font-bold bg-blue-50 text-blue-700 border border-blue-100 capitalize">
                              {job.jobType}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-right">
                            <Button
                              size="sm"
                              onClick={() => handleDeleteJob(job._id)}
                              variant="ghost"
                              className="text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg text-xs font-bold"
                            >
                              <Trash2 className="h-4 w-4 mr-1" /> Delete Listing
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
        )}

      </div>
    </div>
  );
}
