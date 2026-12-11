import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";

import {
  Star,
  MapPin,
  Clock,
  Loader2,
  ArrowLeft,
  CheckCircle,
  Briefcase,
  Award,
  Calendar,
  Heart,
} from "lucide-react";

import Navbar from "../../components/common/Navbar";
import Footer from "../../components/common/Footer";
import { getPublicCaregiverProfile } from "../../services/caregiver.service";
import { useAuth } from "../../context/AuthContext";

function CaregiverProfileView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();

  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchProfile() {
      try {
        setLoading(true);
        setError("");

        const data = await getPublicCaregiverProfile(id);

        if (!cancelled) {
          setProfile(data.profile || null);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err.response?.data?.message ||
              "Unable to load this caregiver's profile."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    if (id) {
      fetchProfile();
    }

    return () => {
      cancelled = true;
    };
  }, [id]);

  // Handle "Book Now" click
  function handleBookNow() {
    if (!isAuthenticated) {
      // Guests are sent to signup as a customer
      navigate(`/signup?role=customer&redirect=${encodeURIComponent(window.location.pathname)}`);
      return;
    }

    if (user.role !== "customer") {
      // Caregivers/admins cannot book — show them a friendly message
      setError("Only customers can book caregivers. Please sign in as a customer.");
      return;
    }

    // Real booking flow comes in a later step.
    navigate(
      `/customer/book/${profile.userId._id}`
    );
  }

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 text-slate-500">
          <Loader2 size={40} className="animate-spin text-teal-700" />
          <p className="mt-4 font-medium">Loading profile...</p>
        </div>
        <Footer />
      </div>
    );
  }

  // Error state
  if (error || !profile) {
    return (
      <div className="min-h-screen bg-slate-50">
        <Navbar />
        <div className="max-w-3xl mx-auto px-6 py-24 text-center">
          <div className="bg-white rounded-2xl p-10 border border-slate-100 shadow-sm">
            <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <Heart size={28} className="text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">
              Profile not available
            </h1>
            <p className="text-slate-500 mt-3">
              {error || "This caregiver profile could not be found."}
            </p>
            <Link
              to="/find-caregiver"
              className="inline-flex items-center gap-2 mt-6 bg-teal-700 hover:bg-teal-800 text-white px-6 py-3 rounded-xl font-semibold transition"
            >
              <ArrowLeft size={16} />
              Back to Find Caregiver
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // Profile data
  const caregiverUser = profile.userId || {};
  const name = caregiverUser.name || "Caregiver";
  const profileImage = caregiverUser.profileImage || "";
  const initial = name.charAt(0).toUpperCase();
  const rating = profile.averageRating || 0;
  const totalReviews = profile.totalReviews || 0;
  const serviceTypes = profile.serviceTypes || [];
  const serviceAreas = profile.serviceAreas || [];
  const skills = profile.skills || [];
  const qualifications = profile.qualifications || [];
  const certifications = profile.certifications || [];
  const availability = profile.availability || [];

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-6 lg:px-10 py-10">

        {/* Back link */}
        <Link
          to="/find-caregiver"
          className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to results
        </Link>

        {/* Profile header card */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">

          <div className="flex flex-col sm:flex-row gap-6">

            {/* Avatar */}
            <div className="shrink-0">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt={name}
                  className="w-28 h-28 rounded-3xl object-cover"
                />
              ) : (
                <div className="w-28 h-28 rounded-3xl bg-teal-100 flex items-center justify-center text-teal-800 font-bold text-4xl">
                  {initial}
                </div>
              )}
            </div>

            {/* Name + meta */}
            <div className="flex-1 min-w-0">

              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h1 className="text-3xl font-bold text-slate-900">
                    {name}
                  </h1>

                  <div className="flex items-center gap-2 mt-2 text-sm text-slate-500">
                    <Star size={16} className="text-yellow-500 fill-yellow-500" />
                    <span className="font-semibold text-slate-700">
                      {rating > 0 ? rating.toFixed(1) : "New caregiver"}
                    </span>
                    {totalReviews > 0 && (
                      <span>
                        ({totalReviews}{" "}
                        {totalReviews === 1 ? "review" : "reviews"})
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <p className="text-3xl font-bold text-teal-800">
                    ₹{profile.hourlyRate}
                  </p>
                  <p className="text-xs text-slate-500">per hour</p>
                </div>
              </div>

              {/* Quick facts */}
              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-4 text-sm text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Briefcase size={15} />
                  {profile.experience}{" "}
                  {profile.experience === 1 ? "year" : "years"} experience
                </span>

                {serviceAreas.length > 0 && (
                  <span className="flex items-center gap-1.5">
                    <MapPin size={15} />
                    {serviceAreas.join(", ")}
                  </span>
                )}

                <span className="flex items-center gap-1.5 text-teal-700 font-medium">
                  <CheckCircle size={15} />
                  Verified caregiver
                </span>
              </div>

            </div>
          </div>

          {/* Book button (below header on mobile, right side on desktop) */}
          <div className="mt-6 pt-6 border-t border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
            <p className="text-sm text-slate-500">
              {isAuthenticated && user.role === "customer"
                ? "Ready to book this caregiver for your loved one?"
                : "Sign in as a customer to book this caregiver."}
            </p>

            <button
              onClick={handleBookNow}
              className="inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-7 py-3 rounded-xl font-bold transition shadow-md"
            >
              Book Now
            </button>
          </div>

        </div>

        {/* About */}
        {profile.about && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-3">
              About
            </h2>
            <p className="text-slate-600 leading-8 whitespace-pre-line">
              {profile.about}
            </p>
          </div>
        )}

        {/* Services */}
        {serviceTypes.length > 0 && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Services offered
            </h2>

            <div className="flex flex-wrap gap-2">
              {serviceTypes.map((type) => (
                <span
                  key={type}
                  className="bg-teal-50 text-teal-800 px-4 py-2 rounded-xl font-medium text-sm capitalize"
                >
                  {type.replace(/_/g, " ")}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {skills.length > 0 && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Skills
            </h2>

            <div className="flex flex-wrap gap-2">
              {skills.map((skill) => (
                <span
                  key={skill}
                  className="bg-slate-100 text-slate-700 px-4 py-2 rounded-xl font-medium text-sm"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Qualifications & Certifications */}
        {(qualifications.length > 0 || certifications.length > 0) && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Qualifications & Certifications
            </h2>

            <div className="space-y-2">
              {qualifications.map((q) => (
                <div
                  key={q}
                  className="flex items-center gap-2 text-slate-700"
                >
                  <Award size={16} className="text-teal-700 shrink-0" />
                  {q}
                </div>
              ))}
              {certifications.map((c) => (
                <div
                  key={c}
                  className="flex items-center gap-2 text-slate-700"
                >
                  <Award size={16} className="text-teal-700 shrink-0" />
                  {c}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Availability */}
        {availability.length > 0 && (
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
            <h2 className="text-xl font-bold text-slate-800 mb-4">
              Availability
            </h2>

            <div className="grid sm:grid-cols-2 gap-3">
              {availability.map((slot, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between bg-slate-50 px-4 py-3 rounded-xl text-sm"
                >
                  <span className="font-semibold text-slate-700">
                    {slot.day}
                  </span>
                  <span className="flex items-center gap-1.5 text-slate-500">
                    <Clock size={14} />
                    {slot.startTime} – {slot.endTime}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Reviews placeholder — we'll build a full list in a later step */}
        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
          <h2 className="text-xl font-bold text-slate-800 mb-3">
            Reviews
          </h2>
          <p className="text-slate-500 text-sm">
            {totalReviews === 0
              ? "This caregiver hasn't received any reviews yet."
              : `${totalReviews} review${
                  totalReviews === 1 ? "" : "s"
                } — full list coming in the next step.`}
          </p>
        </div>

      </div>

      <Footer />
    </div>
  );
}

export default CaregiverProfileView;