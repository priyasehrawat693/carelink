
import { useState } from "react";
import { Link, useSearchParams, useNavigate } from "react-router-dom";

import {
  Heart,
  UserRound,
  BriefcaseBusiness,
  Eye,
  EyeOff,
  ArrowLeft,
} from "lucide-react";

import api from "../../services/api";

function Signup() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  // Get role from URL
  const selectedRole = searchParams.get("role");

  const [role, setRole] = useState(
    selectedRole === "caregiver" ? "caregiver" : "customer"
  );

  // Form data
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  // UI states
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Handle input changes
  function handleChange(e) {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  // Handle role selection
  function handleRoleChange(selectedRole) {
    setRole(selectedRole);
    setError("");
  }

  // Handle signup form submission
  async function handleSubmit(e) {
    e.preventDefault();

    setError("");
    setSuccess("");

    // Password validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    // Prepare data for backend
    const signupData = {
      name: formData.name.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim(),
      password: formData.password,
      role: role,
    };

    try {
      setLoading(true);

      // API call
      const response = await api.post("/auth/signup", signupData);

      console.log("Signup successful:", response.data);

      setSuccess("Account created successfully! Redirecting to login...");

      // Redirect to login page
      setTimeout(() => {
        navigate("/login");
      }, 1500);

    } catch (err) {
      console.error(
        "Signup error:",
        err.response?.data || err.message
      );

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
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
              CARE THAT CONNECTS
            </p>

            <h1 className="text-4xl font-bold leading-tight mt-5">
              A little care can make a big difference.
            </h1>

            <p className="text-teal-100 leading-8 mt-5">
              Join CareLink and become part of a community
              that brings families and caring professionals together.
            </p>
          </div>

          <p className="text-teal-200 text-sm">
            © 2026 CareLink. All rights reserved.
          </p>

        </div>

        {/* RIGHT SECTION */}
        <div className="p-7 sm:p-10 lg:p-12">

          {/* Heading */}
          <div className="mb-8">

            <Link
              to="/"
              className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900"
            >
              <ArrowLeft size={17} />
              Back to Home
            </Link>

            <h2 className="text-3xl font-bold text-slate-900 mt-7">
              Create your account
            </h2>

            <p className="text-slate-500 mt-2">
              Join CareLink. It only takes a few minutes.
            </p>

          </div>

          {/* ROLE SELECTION */}
          <div>

            <label className="text-sm font-semibold text-slate-700">
              I want to join as
            </label>

            <div className="grid grid-cols-2 gap-3 mt-3">

              {/* Customer */}
              <button
                type="button"
                onClick={() => handleRoleChange("customer")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold transition ${
                  role === "customer"
                    ? "border-teal-700 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-500 hover:border-teal-300"
                }`}
              >
                <UserRound size={19} />
                Customer
              </button>

              {/* Caregiver */}
              <button
                type="button"
                onClick={() => handleRoleChange("caregiver")}
                className={`flex items-center justify-center gap-2 py-3 rounded-xl border-2 font-semibold transition ${
                  role === "caregiver"
                    ? "border-teal-700 bg-teal-50 text-teal-800"
                    : "border-slate-200 text-slate-500 hover:border-teal-300"
                }`}
              >
                <BriefcaseBusiness size={19} />
                Caregiver
              </button>

            </div>

          </div>

          {/* SIGNUP FORM */}
          <form onSubmit={handleSubmit} className="mt-7 space-y-4">

            {/* Full Name */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="Enter your full name"
                required
                autoComplete="name"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              />
            </div>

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
                required
                autoComplete="email"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Phone */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={formData.phone}
                onChange={handleChange}
                placeholder="Enter your phone number"
                required
                autoComplete="tel"
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Password
              </label>

              <div className="relative">

                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  className="w-full px-4 py-3 pr-12 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Confirm Password */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Confirm Password
              </label>

              <div className="relative">

                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Enter password again"
                  required
                  autoComplete="new-password"
                  className="w-full px-4 py-3 pr-12 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500"
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? (
                    <EyeOff size={19} />
                  ) : (
                    <Eye size={19} />
                  )}
                </button>

              </div>
            </div>

            {/* Error Message */}
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg text-sm">
                {error}
              </div>
            )}

            {/* Success Message */}
            {success && (
              <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-lg text-sm">
                {success}
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full bg-teal-700 hover:bg-teal-800 disabled:opacity-60 disabled:cursor-not-allowed text-white py-3.5 rounded-xl font-bold transition shadow-md"
            >
              {loading ? "Creating Account..." : "Create Account"}
            </button>

          </form>

          {/* Login Link */}
          <p className="text-center text-sm text-slate-500 mt-7">
            Already have an account?{" "}

            <Link
              to="/login"
              className="text-teal-800 font-bold hover:underline"
            >
              Login
            </Link>
          </p>

        </div>

      </div>

    </div>
  );
}

export default Signup;
