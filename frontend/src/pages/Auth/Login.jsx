import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Mail, Lock, LogIn, ArrowRight } from "lucide-react";
import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { setUser, setLoading } from "../../features/authSlice";
import API from "../../services/api";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("student");
  const [errorMsg, setErrorMsg] = useState("");
  const { loading } = useSelector((state) => state.auth);

  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErrorMsg("");
    dispatch(setLoading(true));

    try {
      const response = await API.post("/auth/login", { email, password, role });
      if (response.data.success) {
        dispatch(setUser(response.data.user));
        
        // Redirect based on role
        if (response.data.user.role === "admin") {
          navigate("/admin/dashboard");
        } else if (response.data.user.role === "recruiter") {
          navigate("/employer/dashboard");
        } else {
          navigate("/find-job");
        }
      }
    } catch (error) {
      console.error("Login failed:", error);
      setErrorMsg(error.response?.data?.message || "Invalid credentials. Please try again.");
    } finally {
      dispatch(setLoading(false));
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50 items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <Card className="w-full max-w-md border-slate-200/80 shadow-xl bg-white rounded-2xl p-2">
        <CardHeader className="space-y-1 text-center">
          <div className="mx-auto bg-blue-50 p-3 rounded-2xl text-blue-600 w-fit mb-3">
            <LogIn className="h-6 w-6" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-slate-900">Welcome Back</CardTitle>
          <CardDescription className="text-slate-400">
            Sign in to access your dashboard and active listings
          </CardDescription>
        </CardHeader>
        <CardContent>
          {errorMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-red-50 text-red-600 text-xs font-semibold border border-red-100">
              {errorMsg}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-1.5">
              <Label htmlFor="email" className="text-slate-700 font-semibold text-xs">Email Address</Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4.5 w-4.5" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="pl-10 rounded-xl border-slate-200 focus-visible:ring-blue-500 font-medium"
                  required
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="password" className="text-slate-700 font-semibold text-xs">Password</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 h-4.5 w-4.5" />
                <Input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="pl-10 rounded-xl border-slate-200 focus-visible:ring-blue-500 font-medium"
                  required
                />
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <Label className="text-slate-700 font-semibold text-xs">Select Your Role</Label>
              <RadioGroup value={role} onValueChange={setRole} className="grid grid-cols-3 gap-2">
                <div>
                  <RadioGroupItem value="student" id="student" className="peer sr-only" />
                  <Label
                    htmlFor="student"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-slate-100 bg-white p-3 hover:bg-slate-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/20 text-center cursor-pointer transition-all duration-200 font-semibold text-xs text-slate-700"
                  >
                    Job Seeker
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="recruiter" id="recruiter" className="peer sr-only" />
                  <Label
                    htmlFor="recruiter"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-slate-100 bg-white p-3 hover:bg-slate-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/20 text-center cursor-pointer transition-all duration-200 font-semibold text-xs text-slate-700"
                  >
                    Employer
                  </Label>
                </div>
                <div>
                  <RadioGroupItem value="admin" id="admin" className="peer sr-only" />
                  <Label
                    htmlFor="admin"
                    className="flex flex-col items-center justify-between rounded-xl border-2 border-slate-100 bg-white p-3 hover:bg-slate-50 peer-data-[state=checked]:border-blue-600 peer-data-[state=checked]:bg-blue-50/20 text-center cursor-pointer transition-all duration-200 font-semibold text-xs text-slate-700"
                  >
                    Admin
                  </Label>
                </div>
              </RadioGroup>
            </div>

            <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700 text-white rounded-xl py-6 font-semibold shadow-md shadow-blue-500/10 transition-all duration-300 mt-2" disabled={loading}>
              {loading ? (
                <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent mr-2"></div>
              ) : null}
              Sign In <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </form>
        </CardContent>
        <CardFooter className="flex flex-col items-center pb-6">
          <p className="text-center text-sm text-slate-500 mt-2">
            Don't have an account?{" "}
            <NavLink to="/register" className="font-semibold text-blue-600 hover:underline">
              Create an account
            </NavLink>
          </p>
        </CardFooter>
      </Card>
    </div>
  );
}
