import { Button } from "@/components/ui/button";
import { Briefcase, Menu, Bell, LogOut, User, LayoutDashboard } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { NavLink, useNavigate } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import { clearUser } from "../features/authSlice";
import API from "../services/api";

export function Header() {
  const { user } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await API.get("/auth/logout");
      dispatch(clearUser());
      navigate("/login");
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/90 shadow-sm">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        {/* Logo */}
        <NavLink to="/" className="flex items-center space-x-2 group">
          <div className="bg-blue-600 p-2 rounded-lg text-white group-hover:bg-violet-600 transition-colors duration-300">
            <Briefcase className="h-5 w-5" />
          </div>
          <span className="text-xl font-bold bg-gradient-to-r from-blue-600 via-violet-600 to-cyan-500 bg-clip-text text-transparent">
            JobPortal Pro
          </span>
        </NavLink>

        {/* Navigation Links */}
        <nav className="hidden md:flex items-center space-x-6">
          <NavLink
            to="/"
            className={({ isActive }) =>
              `text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive ? "text-blue-600 font-semibold" : "text-slate-600 dark:text-slate-300"
              }`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/about"
            className={({ isActive }) =>
              `text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive ? "text-blue-600 font-semibold" : "text-slate-600 dark:text-slate-300"
              }`
            }
          >
            About
          </NavLink>
          <NavLink
            to="/find-job"
            className={({ isActive }) =>
              `text-sm font-medium transition-colors hover:text-blue-600 ${
                isActive ? "text-blue-600 font-semibold" : "text-slate-600 dark:text-slate-300"
              }`
            }
          >
            Find Jobs
          </NavLink>
          {user && user.role === "recruiter" && (
            <NavLink
              to="/employer/dashboard"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-blue-600 ${
                  isActive ? "text-blue-600 font-semibold" : "text-slate-600 dark:text-slate-300"
                }`
              }
            >
              Dashboard
            </NavLink>
          )}
          {user && user.role === "admin" && (
            <NavLink
              to="/admin/dashboard"
              className={({ isActive }) =>
                `text-sm font-medium transition-colors hover:text-blue-600 ${
                  isActive ? "text-blue-600 font-semibold" : "text-slate-600 dark:text-slate-300"
                }`
              }
            >
              Admin Panel
            </NavLink>
          )}
        </nav>

        {/* Actions Menu */}
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              {/* Notifications Icon */}
              <Button variant="ghost" size="icon" className="relative text-slate-600 hover:text-blue-600">
                <Bell className="h-5 w-5" />
                <span className="absolute right-1 top-1 flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-cyan-500"></span>
                </span>
              </Button>

              {/* User Avatar & Dropdown */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-9 w-9 rounded-full border-2 border-slate-100 p-0 hover:opacity-90">
                    <Avatar className="h-8 w-8">
                      <AvatarImage
                        src={user.profile?.profilePhoto ? `http://localhost:5000${user.profile.profilePhoto}` : ""}
                        alt={user.fullName}
                      />
                      <AvatarFallback className="bg-gradient-to-br from-blue-500 to-violet-600 text-white font-semibold">
                        {user.fullName.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-56 mt-2">
                  <div className="flex flex-col space-y-1 p-2 border-b border-slate-100">
                    <p className="text-sm font-semibold text-slate-800">{user.fullName}</p>
                    <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    <span className="inline-flex self-start items-center px-2 py-0.5 mt-1 rounded text-2xs font-medium bg-blue-50 text-blue-700 capitalize border border-blue-100">
                      {user.role === "student" ? "Job Seeker" : user.role === "recruiter" ? "Employer" : "Admin"}
                    </span>
                  </div>
                  {user.role === "student" && (
                    <DropdownMenuItem asChild>
                      <NavLink to="/profile" className="flex items-center cursor-pointer">
                        <User className="mr-2 h-4 w-4 text-slate-500" />
                        <span>My Profile</span>
                      </NavLink>
                    </DropdownMenuItem>
                  )}
                  {user.role === "recruiter" && (
                    <DropdownMenuItem asChild>
                      <NavLink to="/employer/dashboard" className="flex items-center cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4 text-slate-500" />
                        <span>Employer Dashboard</span>
                      </NavLink>
                    </DropdownMenuItem>
                  )}
                  {user.role === "admin" && (
                    <DropdownMenuItem asChild>
                      <NavLink to="/admin/dashboard" className="flex items-center cursor-pointer">
                        <LayoutDashboard className="mr-2 h-4 w-4 text-slate-500" />
                        <span>Admin Dashboard</span>
                      </NavLink>
                    </DropdownMenuItem>
                  )}
                  <DropdownMenuItem onClick={handleLogout} className="text-red-600 cursor-pointer focus:bg-red-50 focus:text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <NavLink to="/login">
                <Button variant="ghost" className="text-slate-600 hover:text-blue-600">Sign In</Button>
              </NavLink>
              <NavLink to="/register">
                <Button className="bg-blue-600 text-white hover:bg-blue-700 shadow-md shadow-blue-200">Get Started</Button>
              </NavLink>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
