import { Briefcase, Github, Linkedin, Twitter, Heart } from "lucide-react";
import { NavLink } from "react-router-dom";

export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white text-slate-600 dark:border-slate-800 dark:bg-slate-900">
      <div className="container mx-auto px-4 py-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between space-y-4 md:space-y-0">
          {/* Logo & Info */}
          <div className="flex items-center space-x-2">
            <div className="bg-blue-600 p-1.5 rounded text-white">
              <Briefcase className="h-4 w-4" />
            </div>
            <span className="text-lg font-bold bg-gradient-to-r from-blue-600 to-violet-600 bg-clip-text text-transparent">
              JobPortal Pro
            </span>
          </div>

          {/* Nav Links */}
          <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium">
            <NavLink to="/" className="hover:text-blue-600 transition-colors">Home</NavLink>
            <NavLink to="/about" className="hover:text-blue-600 transition-colors">About</NavLink>
            <NavLink to="/find-job" className="hover:text-blue-600 transition-colors">Find Jobs</NavLink>
          </div>

          {/* Socials */}
          <div className="flex items-center space-x-4">
            <a href="https://github.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
              <Github className="h-5 w-5" />
            </a>
            <a href="https://linkedin.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
              <Linkedin className="h-5 w-5" />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noreferrer" className="text-slate-400 hover:text-blue-600 transition-colors">
              <Twitter className="h-5 w-5" />
            </a>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-100 dark:border-slate-800 pt-6 flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs text-slate-400">
          <p>© {new Date().getFullYear()} JobPortal Pro. All rights reserved.</p>
          <p className="flex items-center mt-2 sm:mt-0">
            Made with <Heart className="mx-1 h-3.5 w-3.5 text-red-500 fill-current" /> for learners and job seekers.
          </p>
        </div>
      </div>
    </footer>
  );
}
