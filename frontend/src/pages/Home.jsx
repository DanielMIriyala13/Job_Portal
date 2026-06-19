import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Briefcase, MapPin, DollarSign, Clock, Search, ArrowRight, Star, TrendingUp, Zap, Users, Building2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import { setSearchKeyword } from "../features/jobSlice";
import API from "../services/api";

const CATEGORIES = [
  { name: "Technology", icon: Zap, count: "1,200+ Jobs" },
  { name: "Design", icon: Star, count: "400+ Jobs" },
  { name: "Marketing", icon: TrendingUp, count: "650+ Jobs" },
  { name: "Management", icon: Users, icon2: Building2, count: "300+ Jobs" },
];

export default function Home() {
  const [keyword, setKeyword] = useState("");
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    const fetchRecentJobs = async () => {
      try {
        const response = await API.get("/job/get");
        if (response.data.success) {
          // Display the top 3 most recent jobs
          setRecentJobs(response.data.jobs.slice(0, 3));
        }
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchRecentJobs();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    dispatch(setSearchKeyword(keyword));
    navigate("/find-job");
  };

  const handleCategorySearch = (catName) => {
    dispatch(setSearchKeyword(catName));
    navigate("/find-job");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 flex flex-col font-sans">
      <main className="flex-grow">
        
        {/* Hero Section */}
        <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 py-24 text-white">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-blue-400 via-transparent to-transparent"></div>
          <div className="container mx-auto relative z-10 px-4 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-400/20 mb-6">
              <Zap className="h-3.5 w-3.5 fill-current" /> Empowering Your Career Journey
            </span>
            <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl md:text-6xl mb-6">
              Discover Your <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-cyan-300 bg-clip-text text-transparent">Dream Career</span>
            </h1>
            <p className="max-w-2xl mx-auto text-base sm:text-lg md:text-xl text-slate-300 mb-10 leading-relaxed">
              Find, apply, and secure opportunities at fast-growing tech startups and leading enterprise companies.
            </p>

            {/* Search Input Bar */}
            <form onSubmit={handleSearch} className="max-w-3xl mx-auto flex flex-col sm:flex-row gap-3 bg-white/5 p-2 rounded-2xl border border-white/10 backdrop-blur-md shadow-2xl">
              <div className="relative flex-grow flex items-center">
                <Search className="absolute left-4 h-5 w-5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Job title, keywords, or company..."
                  value={keyword}
                  onChange={(e) => setKeyword(e.target.value)}
                  className="w-full bg-white/95 text-slate-900 placeholder-slate-400 pl-12 pr-4 py-6 rounded-xl border-0 focus-visible:ring-2 focus-visible:ring-blue-500 font-medium"
                />
              </div>
              <Button type="submit" size="lg" className="bg-blue-600 text-white hover:bg-blue-700 py-6 px-8 rounded-xl font-semibold transition-all duration-300 shadow-lg shadow-blue-500/20">
                Search Jobs
              </Button>
            </form>
          </div>
        </section>

        {/* Categories Section */}
        <section className="py-20 bg-white border-y border-slate-100">
          <div className="container mx-auto px-4">
            <h2 className="text-3xl font-bold text-center mb-2 tracking-tight text-slate-900">Explore Job Categories</h2>
            <p className="text-slate-500 text-center mb-12">Search positions tailored to your industry expertise.</p>
            
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {CATEGORIES.map((cat, idx) => {
                const IconComponent = cat.icon;
                return (
                  <div
                    key={idx}
                    onClick={() => handleCategorySearch(cat.name)}
                    className="group border border-slate-100 rounded-2xl p-6 bg-slate-50 hover:bg-white hover:border-blue-100 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 cursor-pointer flex items-center space-x-4"
                  >
                    <div className="p-3 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-600 group-hover:text-white transition-colors duration-300">
                      <IconComponent className="h-6 w-6" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{cat.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5">{cat.count}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Featured Openings Section */}
        <section className="py-20">
          <div className="container mx-auto px-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-12">
              <div>
                <h2 className="text-3xl font-bold tracking-tight text-slate-900">Latest Openings</h2>
                <p className="text-slate-500 mt-1">Explore fresh job listings published directly by verified employers.</p>
              </div>
              <Button onClick={() => navigate("/find-job")} variant="outline" className="mt-4 sm:mt-0 border-blue-200 text-blue-600 hover:bg-blue-50 rounded-xl">
                Browse All Openings <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>

            {loading ? (
              <div className="grid gap-6 md:grid-cols-3">
                {[1, 2, 3].map((v) => (
                  <Card key={v} className="animate-pulse h-60 bg-slate-100 border-0 rounded-2xl"></Card>
                ))}
              </div>
            ) : recentJobs.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200 shadow-sm max-w-lg mx-auto">
                <Briefcase className="h-12 w-12 text-slate-300 mx-auto mb-4" />
                <h3 className="text-lg font-bold text-slate-700">No Jobs Listed Yet</h3>
                <p className="text-sm text-slate-400 mt-1 mb-4">Check back soon for recent openings.</p>
              </div>
            ) : (
              <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
                {recentJobs.map((job) => (
                  <Card
                    key={job._id}
                    className="group border border-slate-200/60 bg-white hover:border-blue-200 hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 rounded-2xl overflow-hidden flex flex-col justify-between"
                  >
                    <CardHeader className="pb-4">
                      <div className="flex justify-between items-start">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-cyan-50 text-cyan-700 border border-cyan-100">
                          {job.jobType}
                        </span>
                        <span className="text-xs text-slate-400 flex items-center">
                          <Clock className="h-3.5 w-3.5 mr-1" /> {new Date(job.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <CardTitle className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors mt-4">
                        {job.title}
                      </CardTitle>
                      <p className="text-xs text-slate-500 font-medium mt-1">{job.company?.name || "Independent Recruiter"}</p>
                    </CardHeader>

                    <CardContent className="pb-4">
                      <p className="text-sm text-slate-600 line-clamp-3 mb-4 leading-relaxed">{job.description}</p>
                      <div className="flex flex-col gap-2 text-xs text-slate-500">
                        <span className="flex items-center font-medium">
                          <MapPin className="h-4 w-4 mr-1.5 text-slate-400" /> {job.location}
                        </span>
                        <span className="flex items-center font-medium">
                          <DollarSign className="h-4 w-4 mr-1.5 text-slate-400" /> ${job.salary.toLocaleString()}/yr
                        </span>
                      </div>
                    </CardContent>

                    <CardFooter className="pt-4 border-t border-slate-50 bg-slate-50/50">
                      <Button
                        onClick={() => navigate(`/job/${job._id}`)}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-xl"
                      >
                        View Details
                      </Button>
                    </CardFooter>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
