import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

function ProtectedRoute({ allowedRoles, children }) {
  const { user, loading, isAuthenticated } = useAuth();

  // Wait until authentication check finishes
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-teal-700 border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="mt-4 text-slate-600 font-medium">
            Checking your account...
          </p>
        </div>
      </div>
    );
  }

  // If user is not logged in
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // If user role is not allowed
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    if (user.role === "customer") {
      return <Navigate to="/customer/dashboard" replace />;
    }

    if (user.role === "caregiver") {
      return <Navigate to="/caregiver/dashboard" replace />;
    }

    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" replace />;
    }

    return <Navigate to="/" replace />;
  }

  // User is authenticated and has permission
  return children;
}

export default ProtectedRoute;
