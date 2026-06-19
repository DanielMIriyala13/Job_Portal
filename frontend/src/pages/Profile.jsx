import React, { useEffect, useState } from "react";
import { useSelector, useDispatch } from "react-redux";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Mail, Phone, User, FileText, Upload, Plus, Pencil, CheckCircle } from "lucide-react";
import { setUser } from "../features/authSlice";
import API from "../services/api";

export default function Profile() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();

  // Profile fields state
  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phoneNumber, setPhoneNumber] = useState(user?.phoneNumber || "");
  const [bio, setBio] = useState(user?.profile?.bio || "");
  const [skills, setSkills] = useState(user?.profile?.skills?.join(", ") || "");
  const [resumeFile, setResumeFile] = useState(null);

  const [appliedJobs, setAppliedJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [editMode, setEditMode] = useState(false);
  const [updateLoading, setUpdateLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  const fetchAppliedJobs = async () => {
    try {
      const response = await API.get("/application/get");
      if (response.data.success) {
        setAppliedJobs(response.data.application);
      }
    } catch (error) {
      console.error("Error fetching applied jobs:", error);
    } finally {
      setLoadingJobs(false);
    }
  };

  useEffect(() => {
    fetchAppliedJobs();
  }, []);

  const handleProfileUpdate = async (e) => {
    e.preventDefault();
    setUpdateLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const formData = new FormData();
      formData.append("fullName", fullName);
      formData.append("phoneNumber", phoneNumber);
      formData.append("bio", bio);
      formData.append("skills", skills);
      if (resumeFile) {
        formData.append("file", resumeFile);
      }

      const response = await API.post("/auth/profile/update", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      if (response.data.success) {
        dispatch(setUser(response.data.user));
        setSuccessMsg("Profile updated successfully!");
        setEditMode(false);
        setResumeFile(null);
        setTimeout(() => setSuccessMsg(""), 3000);
      }
    } catch (error) {
      console.error("Profile update failed:", error);
      setErrorMsg(error.response?.data?.message || "Failed to update profile.");
    } finally {
      setUpdateLoading(false);
    }
  };

  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case "accepted":
        return "bg-green-50 text-green-700 border-green-100";
      case "rejected":
        return "bg-red-50 text-red-700 border-red-100";
      default:
        return "bg-yellow-50 text-yellow-700 border-yellow-100";
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 py-10 px-4">
      <div className="container mx-auto max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Side: Personal Info (View/Edit) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-slate-200/80 rounded-2xl bg-white shadow-md overflow-hidden">
            <CardHeader className="bg-slate-900 text-white text-center pb-8 pt-8">
              <div className="relative mx-auto h-20 w-20 rounded-full border-4 border-white overflow-hidden bg-gradient-to-br from-blue-500 to-violet-600 flex items-center justify-center text-2xl font-bold mb-4 shadow">
                {user?.profile?.profilePhoto ? (
                  <img src={`http://localhost:5000${user.profile.profilePhoto}`} alt={user.fullName} className="h-full w-full object-cover" />
                ) : (
                  user?.fullName.charAt(0).toUpperCase()
                )}
              </div>
              <CardTitle className="text-xl font-bold">{user?.fullName}</CardTitle>
              <span className="inline-flex items-center px-2.5 py-0.5 mt-2 rounded text-2xs font-semibold bg-white/10 text-blue-200 border border-white/10">
                Job Seeker
              </span>
            </CardHeader>

            <CardContent className="p-6 space-y-5">
              {successMsg && (
                <div className="flex items-center gap-1.5 text-xs text-green-600 font-semibold bg-green-50 border border-green-100 p-2.5 rounded-xl">
                  <CheckCircle className="h-4.5 w-4.5" /> {successMsg}
                </div>
              )}
              {errorMsg && (
                <div className="text-xs text-red-600 font-semibold bg-red-50 border border-red-100 p-2.5 rounded-xl">
                  {errorMsg}
                </div>
              )}

              {!editMode ? (
                // View Mode
                <div className="space-y-4 text-sm">
                  <div className="flex items-center space-x-3 text-slate-600">
                    <Mail className="h-4.5 w-4.5 text-slate-400" />
                    <span>{user?.email}</span>
                  </div>
                  <div className="flex items-center space-x-3 text-slate-600">
                    <Phone className="h-4.5 w-4.5 text-slate-400" />
                    <span>{user?.phoneNumber}</span>
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <h4 className="font-bold text-slate-900 mb-1.5">Bio</h4>
                    <p className="text-slate-500 leading-relaxed text-xs">{user?.profile?.bio || "No bio added yet."}</p>
                  </div>
                  <div className="border-t border-slate-100 pt-4">
                    <h4 className="font-bold text-slate-900 mb-2">Skills</h4>
                    {user?.profile?.skills && user.profile.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {user.profile.skills.map((skill, idx) => (
                          <span key={idx} className="px-2 py-0.5 rounded text-2xs font-medium bg-blue-50 text-blue-700 border border-blue-100">
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">No skills added.</p>
                    )}
                  </div>

                  {user?.profile?.resume && (
                    <div className="border-t border-slate-100 pt-4 flex items-center justify-between bg-slate-50 p-3 rounded-xl border border-slate-100">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-5 w-5 text-blue-600" />
                        <span className="text-xs text-slate-600 font-bold truncate max-w-40">
                          {user.profile.resumeOriginalName || "Resume"}
                        </span>
                      </div>
                      <a href={`http://localhost:5000${user.profile.resume}`} target="_blank" rel="noreferrer" className="text-xs text-blue-600 hover:underline font-bold">
                        View
                      </a>
                    </div>
                  )}

                  <Button onClick={() => setEditMode(true)} className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-semibold mt-4">
                    <Pencil className="h-4 w-4 mr-2" /> Edit Profile
                  </Button>
                </div>
              ) : (
                // Edit Mode Form
                <form onSubmit={handleProfileUpdate} className="space-y-4">
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Full Name</Label>
                    <Input value={fullName} onChange={(e) => setFullName(e.target.value)} required className="rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Phone Number</Label>
                    <Input value={phoneNumber} onChange={(e) => setPhoneNumber(e.target.value)} required className="rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Bio</Label>
                    <Textarea value={bio} onChange={(e) => setBio(e.target.value)} rows={3} className="rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Skills (Comma-separated)</Label>
                    <Input value={skills} onChange={(e) => setSkills(e.target.value)} placeholder="React, Node.js, Mongoose" className="rounded-xl border-slate-200" />
                  </div>
                  <div className="space-y-1.5">
                    <Label className="text-xs font-semibold text-slate-700">Update Resume File (PDF/DOCX)</Label>
                    <div className="border-2 border-dashed border-slate-200 rounded-xl p-3 text-center bg-slate-50 cursor-pointer hover:bg-slate-100 transition relative">
                      <input
                        type="file"
                        accept=".pdf,.docx"
                        onChange={(e) => setResumeFile(e.target.files[0])}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <Upload className="h-5 w-5 text-slate-400 mx-auto mb-1" />
                      <p className="text-3xs text-slate-500 font-medium">
                        {resumeFile ? resumeFile.name : "Select or drag new resume file"}
                      </p>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-2">
                    <Button type="submit" disabled={updateLoading} className="flex-grow bg-blue-600 hover:bg-blue-700 text-white rounded-xl">
                      {updateLoading && (
                        <div className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
                      )}
                      Save
                    </Button>
                    <Button type="button" onClick={() => setEditMode(false)} variant="outline" className="border-slate-200 text-slate-600 rounded-xl">
                      Cancel
                    </Button>
                  </div>
                </form>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Side: Applied Jobs Table */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200/80 rounded-2xl bg-white shadow-md">
            <CardHeader className="border-b border-slate-100">
              <CardTitle className="text-lg font-bold text-slate-900">Applied Jobs</CardTitle>
              <CardDescription>Status tracker for jobs you have applied to.</CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              {loadingJobs ? (
                <div className="p-8 text-center">
                  <div className="h-6 w-6 animate-spin rounded-full border-2 border-blue-600 border-t-transparent mx-auto"></div>
                </div>
              ) : appliedJobs.length === 0 ? (
                <div className="p-12 text-center">
                  <FileText className="h-10 w-10 text-slate-300 mx-auto mb-2" />
                  <p className="text-sm font-bold text-slate-700">No applications sent yet.</p>
                  <p className="text-xs text-slate-400 mt-1">Start browsing and apply to jobs to track them here.</p>
                </div>
              ) : (
                <div className="overflow-x-auto w-full">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 text-2xs font-bold uppercase tracking-wider">
                        <th className="py-4 px-6">Job Role</th>
                        <th className="py-4 px-6">Company</th>
                        <th className="py-4 px-6">Applied Date</th>
                        <th className="py-4 px-6 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {appliedJobs.map((app) => (
                        <tr key={app._id} className="hover:bg-slate-50/50 transition-colors">
                          <td className="py-4 px-6 font-bold text-slate-950">{app.job?.title || "N/A"}</td>
                          <td className="py-4 px-6 text-slate-500">{app.job?.company?.name || "N/A"}</td>
                          <td className="py-4 px-6 text-slate-400 text-xs">
                            {new Date(app.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-4 px-6 text-right">
                            <span className={`inline-flex px-2 py-0.5 rounded text-2xs font-bold border capitalize ${getStatusColor(app.status)}`}>
                              {app.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

      </div>
    </div>
  );
}
