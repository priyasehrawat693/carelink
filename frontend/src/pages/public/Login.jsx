import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import {
  Heart,
  Eye,
  EyeOff,
  ArrowLeft,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Login() {
  const navigate = useNavigate();

  // Get login function from AuthContext
  const { login } = useAuth();

  // Form data
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Redirect user according to role
  function redirectUser(role) {
    if (role === "customer") {
      navigate("/customer/dashboard");
    } else if (role === "caregiver") {
      navigate("/caregiver/dashboard");
    } else if (role === "admin") {
      navigate("/admin/dashboard");
    } else {
      setError("Invalid user role. Please contact support.");
    }
  }

  // Handle login
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!formData.email.trim() || !formData.password) {
      setError("Please enter your email and password.");
      return;
    }

    try {
      setLoading(true);

      // Login through AuthContext
      const loggedInUser = await login({
        email: formData.email.trim(),
        password: formData.password,
      });

      // Validate user information
      if (!loggedInUser || !loggedInUser.role) {
        throw new Error("Unable to retrieve user information.");
      }

      // Redirect according to user role
      redirectUser(loggedInUser.role);

    } catch (err) {
      console.error(
        "Login error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Login failed. Please try again."
      );

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center px-5 py-12">

      <div className="w-full max-w-5xl bg-white rounded-3xl shadow-xl overflow-hidden grid md:grid-cols-2">

        {/* LEFT SECTION */}
        <div className="hidden md:flex flex-col justify-between bg-teal-800 text-white p-12">

          <Link to="/" className="flex items-center gap-2">
            <Heart size={30} />
            <span className="text-2xl font-bold">
              CareLink
            </span>
          </Link>

          <div>
            <p className="text-teal-200 font-semibold tracking-widest text-sm">
              WELCOME BACK
            </p>

            <h1 className="text-4xl font-bold leading-tight mt-5">
              Care connects us. Welcome home.
            </h1>

            <p className="text-teal-100 leading-8 mt-5">
              Log in to manage your care journey, connect
              with people and stay close to what matters.
            </p>

            <div className="flex items-center gap-3 mt-8">
              <div className="bg-teal-700 p-3 rounded-xl">
                <ShieldCheck size={25} />
              </div>

              <div>
                <p className="font-semibold">
                  Your account matters
                </p>

                <p className="text-teal-200 text-sm">
                  Secure and convenient access
                </p>
              </div>
            </div>
          </div>

          <p className="text-teal-200 text-sm">
            © 2026 CareLink. All rights reserved.
          </p>

        </div>

        {/* RIGHT SECTION */}
        <div className="p-7 sm:p-10 lg:p-12">

          {/* Heading */}
          <div className="mb-9">

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900"
            >
              <ArrowLeft size={17} />
              Back to Home
            </Link>

            <h2 className="text-3xl font-bold text-slate-900 mt-8">
              Welcome back!
            </h2>

            <p className="text-slate-500 mt-2">
              Please enter your details to log in.
            </p>

          </div>

          {/* LOGIN FORM */}
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Email */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Email Address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                autoComplete="email"
                required
                className="w-full px-4 py-3.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 transition"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="text-sm font-semibold text-slate-700">
                  Password
                </label>
              </div>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                  className="w-full px-4 py-3.5 pr-12 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 transition"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-teal-700"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={20} />
                  ) : (
                    <Eye size={20} />
                  )}
                </button>

              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm"
              >
                {error}
              </div>
            )}

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-700 hover:bg-teal-800 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-bold transition shadow-md"
            >
              {loading ? "Logging in..." : "Login to CareLink"}
            </button>

          </form>

          {/* Signup Link */}
          <p className="text-center text-sm text-slate-500 mt-8">
            Don't have an account?{" "}

            <Link
              to="/signup"
              className="text-teal-800 font-bold hover:underline"
            >
              Create Account
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Login;
