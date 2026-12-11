
import { BrowserRouter, Routes, Route,Link } from "react-router-dom";

import Home from "../pages/public/Home";
import Login from "../pages/public/Login";
import Signup from "../pages/public/signup";
import FindCare from "../pages/public/FindCare";

import CaregiverProfileView from "../pages/public/CaregiverProfileView";
import CaregiverDashboard from "../pages/caregiver/CaregiverDashboard";
import CaregiverProfile from "../pages/caregiver/CaregiverProfile";
import Verification from "../pages/caregiver/Verification";
import JobRequests from "../pages/caregiver/JobRequests";
import WorkHistory from "../pages/caregiver/WorkHistory";

import CustomerDashboard from "../pages/customer/CustomerDashboard";
import CareRecipients from "../pages/customer/CareRecipients";
import CreateBooking from "../pages/customer/CreateBooking";
import Bookings from "../pages/customer/Bookings";

import AdminDashboard from "../pages/admin/AdminDashboard";
import AdminVerify from "../pages/admin/AdminVerify";
import AdminUsers from "../pages/admin/AdminUsers";
import AdminBookings from "../pages/admin/AdminBookings";


import ProtectedRoute from "../components/common/ProtectedRoute";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>

        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/find-caregiver" element={<FindCare />} />
        <Route path="/caregiver/:id/public" element={<CaregiverProfileView />} />

        {/* Customer Routes */}
        <Route
          path="/customer/dashboard"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CustomerDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/customer/care-recipients"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CareRecipients />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/book/:caregiverId"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <CreateBooking />
            </ProtectedRoute>
          }
        />

        <Route
          path="/customer/bookings"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <Bookings />
            </ProtectedRoute>
          }
        />


        {/* Caregiver Routes */}
        <Route
          path="/caregiver/dashboard"
          element={
            <ProtectedRoute allowedRoles={["caregiver"]}>
              <CaregiverDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/caregiver/profile"
          element={
            <ProtectedRoute allowedRoles={["caregiver"]}>
              <CaregiverProfile />
            </ProtectedRoute>
          }
        />

        <Route
          path="/caregiver/verification"
          element={
            <ProtectedRoute allowedRoles={["caregiver"]}>
              <Verification />
            </ProtectedRoute>
          }
        />

        <Route
          path="/caregiver/job-requests"
          element={
            <ProtectedRoute allowedRoles={["caregiver"]}>
              <JobRequests />
            </ProtectedRoute>
          }
        />

        <Route
          path="/caregiver/work-history"
          element={
            <ProtectedRoute allowedRoles={["caregiver"]}>
              <WorkHistory />
            </ProtectedRoute>
          }
        />

        {/* Admin Routes */}
        <Route
          path="/admin/dashboard"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route
          path="/admin/verify"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <AdminVerify />
            </ProtectedRoute>
          }
        />
        <Route
            path="/admin/users"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminUsers />
              </ProtectedRoute>
            }
          />

          <Route
            path="/admin/bookings"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminBookings />
              </ProtectedRoute>
            }
          />

        {/* Unknown Route */}
        <Route
          path="*"
          element={
            <div className="min-h-screen flex items-center justify-center">
              <div className="text-center">
                <h1 className="text-5xl font-bold text-slate-800">404</h1>
                <p className="text-slate-500 mt-3">Page not found.</p>
                <Link to="/" className="text-teal-700 font-semibold mt-5 inline-block">
                  Go Home
                </Link>
              </div>
            </div>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;
