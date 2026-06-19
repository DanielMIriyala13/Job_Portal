import { createBrowserRouter, RouterProvider } from "react-router-dom";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { setUser } from "./features/authSlice";
import API from "./services/api";

import Layout from "./pages/Layout";
import Home from "./pages/Home";
import About from "./pages/About";
import FindJobs from "./pages/FindJob";
import LoginPage from "./pages/Auth/Login";
import Register from "./pages/Auth/Register";
import Profile from "./pages/Profile";
import JobDetails from "./pages/JobDetails";
import EmployerDashboard from "./pages/EmployerDashboard";
import AdminDashboard from "./pages/AdminDashboard";
import ProtectedLayout from "./layouts/ProtectedLayout";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Layout />,
    children: [
      {
        path: "/",
        element: <Home />,
      },
      {
        path: "/about",
        element: <About />,
      },
      {
        path: "/find-job",
        element: <FindJobs />,
      },
      {
        path: "/job/:id",
        element: <JobDetails />,
      },
      // Job Seeker Profile (Protected)
      {
        element: <ProtectedLayout allowedRoles={["student"]} />,
        children: [
          {
            path: "/profile",
            element: <Profile />,
          },
        ],
      },
      // Employer Dashboard (Protected)
      {
        element: <ProtectedLayout allowedRoles={["recruiter"]} />,
        children: [
          {
            path: "/employer/dashboard",
            element: <EmployerDashboard />,
          },
        ],
      },
      // Admin Dashboard (Protected)
      {
        element: <ProtectedLayout allowedRoles={["admin"]} />,
        children: [
          {
            path: "/admin/dashboard",
            element: <AdminDashboard />,
          },
        ],
      },
    ],
  },
  {
    path: "/login",
    element: <LoginPage />,
  },
  {
    path: "/register",
    element: <Register />,
  },
]);

function App() {
  const dispatch = useDispatch();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const checkSession = async () => {
      try {
        const response = await API.get("/auth/me");
        if (response.data.success) {
          dispatch(setUser(response.data.user));
        }
      } catch (error) {
        console.log("No active session found.");
      } finally {
        setLoading(false);
      }
    };
    checkSession();
  }, [dispatch]);

  if (loading) {
    return (
      <div className="flex h-screen w-screen items-center justify-center bg-slate-50">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-blue-600 border-t-transparent"></div>
      </div>
    );
  }

  return <RouterProvider router={router} />;
}

export default App;
