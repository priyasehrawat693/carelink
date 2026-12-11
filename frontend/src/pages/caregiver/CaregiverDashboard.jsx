import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  UserRound,
  ShieldCheck,
  BriefcaseBusiness,
  History,
  LogOut,
  ArrowRight,
  Sparkles,
  Clock,
  Heart,
  Star,
  CheckCircle,
  Quote,
  TrendingUp,
  Award,
  BadgeCheck,
} from "lucide-react";

import { getMyCaregiverProfile } from "../../services/caregiverSelf.service";
import { getMyCaregiverBookings } from "../../services/booking.service";

function CaregiverDashboard() {
  const { user, logout } = useAuth();

  // Live stats — fail silently if endpoints aren't reachable
  const [stats, setStats] = useState({
    verificationStatus: null,
    completedJobs: 0,
    pendingRequests: 0,
    averageRating: 0,
    totalReviews: 0,
  });

  async function handleLogout() {
    try {
      await logout();
    } finally {
      window.location.href = "/login";
    }
  }

  useEffect(() => {
    let cancelled = false;

    async function loadStats() {
      try {
        const [profileData, bookingsData] = await Promise.all([
          getMyCaregiverProfile().catch(() => ({ profile: null })),
          getMyCaregiverBookings().catch(() => ({ bookings: [] })),
        ]);

        if (cancelled) return;

        const profile = profileData.profile || null;
        const bookings = bookingsData.bookings || [];

        setStats({
          verificationStatus: profile?.verificationStatus || null,
          completedJobs: bookings.filter((b) => b.status === "completed")
            .length,
          pendingRequests: bookings.filter((b) => b.status === "pending")
            .length,
          averageRating: profile?.averageRating || 0,
          totalReviews: profile?.totalReviews || 0,
        });
      } catch (err) {
        // Ignore — stats are cosmetic
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }

  const firstName = (user?.name || "there").split(" ")[0];

  const verificationMeta = (() => {
    const s = stats.verificationStatus;
    if (s === "approved") {
      return {
        label: "Verified Caregiver",
        badge: "bg-green-100 text-green-700",
        icon: BadgeCheck,
      };
    }
    if (s === "rejected") {
      return {
        label: "Verification Rejected",
        badge: "bg-red-100 text-red-700",
        icon: ShieldCheck,
      };
    }
    if (s === "pending") {
      return {
        label: "Verification Pending",
        badge: "bg-yellow-100 text-yellow-700",
        icon: Clock,
      };
    }
    return {
      label: "Profile Not Created",
      badge: "bg-slate-200 text-slate-700",
      icon: UserRound,
    };
  })();

  const VerificationIcon = verificationMeta.icon;

  const featureCards = [
    {
      to: "/caregiver/profile",
      icon: UserRound,
      title: "My Profile",
      description:
        "Showcase your experience, services, hourly rate and availability. A strong profile gets more bookings.",
      accent: "from-cyan-500 to-teal-500",
      bg: "bg-cyan-50",
      iconColor: "text-cyan-700",
      cta: "Edit profile",
    },
    {
      to: "/caregiver/verification",
      icon: ShieldCheck,
      title: "Verification",
      description:
        "Submit identity and qualification documents. Once approved, your profile becomes visible to customers.",
      accent: "from-emerald-500 to-teal-500",
      bg: "bg-emerald-50",
      iconColor: "text-emerald-700",
      cta: "Manage documents",
    },
    {
      to: "/caregiver/job-requests",
      icon: BriefcaseBusiness,
      title: "Job Requests",
      description:
        "See incoming booking requests from customers and accept or reject them based on your availability.",
      accent: "from-blue-500 to-cyan-500",
      bg: "bg-blue-50",
      iconColor: "text-blue-700",
      cta: "View requests",
    },
    {
      to: "/caregiver/work-history",
      icon: History,
      title: "Work History",
      description:
        "Review your completed jobs, customer feedback, and how your average rating has grown over time.",
      accent: "from-indigo-500 to-blue-500",
      bg: "bg-indigo-50",
      iconColor: "text-indigo-700",
      cta: "See history",
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Build your profile",
      description:
        "Add your experience, service types, and hourly rate. The more details you add, the more customers trust you.",
    },
    {
      number: "2",
      title: "Get verified",
      description:
        "Upload identity and qualification documents. Our admin team reviews them, usually within 24 hours.",
    },
    {
      number: "3",
      title: "Start earning",
      description:
        "Once verified, you'll appear in customer searches. Accept bookings, complete jobs, and grow your rating.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* ============ HEADER ============ */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-cyan-50 p-2 rounded-xl">
              <Heart size={22} className="text-cyan-600" />
            </div>
            <span className="text-xl font-bold text-slate-800">
              Care<span className="text-cyan-600">Link</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div className="bg-cyan-100 w-9 h-9 rounded-full flex items-center justify-center text-cyan-800 font-bold">
                {firstName.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-semibold text-slate-700 max-w-[120px] truncate">
                {user?.name}
              </span>
            </div>

            <button
              onClick={handleLogout}
              className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-700 hover:bg-red-50 hover:text-red-600 hover:border-red-200 px-4 py-2 rounded-xl font-semibold text-sm transition"
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-8 sm:py-12">

        {/* ============ HERO ============ */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-cyan-700 via-cyan-600 to-teal-600 p-8 sm:p-12 lg:p-16 text-white shadow-2xl shadow-cyan-900/20 mb-12">
          {/* Decorative blobs */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-teal-300/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-cyan-300/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>

          <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white border border-white/20 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-6">
                <Sparkles size={14} />
                {getGreeting()}, {firstName}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
                Grow your caregiving
                <br />
                <span className="text-cyan-100">career with CareLink.</span>
              </h1>

              <p className="text-cyan-50 mt-5 text-base sm:text-lg leading-8 max-w-xl">
                Build a trusted profile, get verified, and connect with
                families who need your skills. Every completed job helps you
                earn more trust — and more work.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <Link
                  to="/caregiver/profile"
                  className="inline-flex items-center gap-2 bg-white text-cyan-800 px-6 py-3.5 rounded-xl font-bold hover:bg-cyan-50 transition shadow-lg shadow-cyan-900/20"
                >
                  {stats.verificationStatus ? "Edit Profile" : "Create Profile"}
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/caregiver/verification"
                  className="inline-flex items-center gap-2 bg-cyan-800/40 backdrop-blur-sm border border-white/30 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-cyan-800/60 transition"
                >
                  Submit Documents
                </Link>
              </div>

              {/* Status pill */}
              <div className="flex flex-wrap gap-3 mt-8">
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold ${verificationMeta.badge}`}
                >
                  <VerificationIcon size={13} />
                  {verificationMeta.label}
                </span>
                <span className="inline-flex items-center gap-1.5 bg-white/15 backdrop-blur-sm border border-white/20 text-white px-3 py-1.5 rounded-full text-xs font-bold">
                  <Star size={13} className="fill-yellow-300 text-yellow-300" />
                  {stats.averageRating > 0
                    ? `${stats.averageRating.toFixed(1)} rating`
                    : "No reviews yet"}
                </span>
              </div>
            </div>

            {/* Floating stats card */}
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4">
                <p className="text-xs font-bold tracking-widest text-cyan-100 uppercase">
                  Your Stats
                </p>

                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <TrendingUp size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.completedJobs}</p>
                    <p className="text-xs text-cyan-100">
                      {stats.completedJobs === 1
                        ? "Completed Job"
                        : "Completed Jobs"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <BriefcaseBusiness size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {stats.pendingRequests}
                    </p>
                    <p className="text-xs text-cyan-100">
                      {stats.pendingRequests === 1
                        ? "Pending Request"
                        : "Pending Requests"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <Star size={22} className="fill-yellow-300 text-yellow-300" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {stats.averageRating > 0
                        ? stats.averageRating.toFixed(1)
                        : "—"}
                    </p>
                    <p className="text-xs text-cyan-100">
                      {stats.totalReviews > 0
                        ? `From ${stats.totalReviews} review${
                            stats.totalReviews === 1 ? "" : "s"
                          }`
                        : "No reviews yet"}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/20">
                  <p className="text-xs text-cyan-100 leading-5">
                    Complete more jobs to raise your rating and get more
                    booking requests.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ QUICK ACTIONS ============ */}
        <div className="mb-6">
          <p className="text-xs font-bold tracking-widest text-cyan-700 uppercase">
            Quick Actions
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            Manage your caregiving profile
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-16">
          {featureCards.map((card) => {
            const Icon = card.icon;
            return (
              <Link
                key={card.to}
                to={card.to}
                className="group relative bg-white rounded-2xl p-6 border border-slate-100 shadow-sm hover:shadow-2xl hover:-translate-y-1.5 transition-all duration-300 overflow-hidden"
              >
                <div
                  className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${card.accent} opacity-0 group-hover:opacity-100 transition-opacity`}
                ></div>

                <div
                  className={`${card.bg} w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                >
                  <Icon size={24} className={card.iconColor} />
                </div>

                <h3 className="text-lg font-bold text-slate-800 mt-5">
                  {card.title}
                </h3>

                <p className="text-sm text-slate-500 mt-2 leading-6">
                  {card.description}
                </p>

                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-700 group-hover:gap-2.5 transition-all">
                  {card.cta}
                  <ArrowRight size={14} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* ============ HOW IT WORKS ============ */}
        <div className="mb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold tracking-widest text-cyan-700 uppercase">
              Your Journey
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              Three steps to getting hired
            </h2>
            <p className="text-slate-500 mt-3 leading-7">
              From signup to first booking — here's exactly how the CareLink
              caregiver flow works.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative bg-white rounded-2xl p-7 border border-slate-100 shadow-sm"
              >
                <div className="absolute -top-5 left-7 bg-gradient-to-br from-cyan-600 to-teal-600 text-white w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-lg shadow-cyan-600/30">
                  {step.number}
                </div>
                <h3 className="text-lg font-bold text-slate-800 mt-4">
                  {step.title}
                </h3>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* ============ TRUST / TIPS ============ */}
        <div className="grid md:grid-cols-2 gap-5 mb-16">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="bg-cyan-50 p-3 rounded-xl shrink-0">
                <Award size={22} className="text-cyan-700" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">
                  A complete profile gets 3× more bookings
                </h4>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  Caregivers with a photo, detailed services, availability, and
                  a thoughtful bio get significantly more booking requests than
                  bare profiles.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="bg-emerald-50 p-3 rounded-xl shrink-0">
                <Star size={22} className="text-emerald-700" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">
                  Great reviews compound over time
                </h4>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  Every 5-star review raises your average rating, which appears
                  prominently in customer searches. Small consistent quality
                  wins big.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ============ TESTIMONIAL ============ */}
        <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-12 text-white overflow-hidden mb-16">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl"></div>

          <div className="relative max-w-3xl mx-auto text-center">
            <Quote size={36} className="mx-auto text-cyan-400 mb-5" />
            <p className="text-xl sm:text-2xl leading-relaxed font-medium">
              "CareLink helped me find steady work close to home. Within a
              month, I was fully booked — and the families I care for keep
              coming back."
            </p>
            <div className="flex items-center justify-center gap-1 mt-6 text-yellow-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={18} className="fill-yellow-400" />
              ))}
            </div>
            <p className="text-sm text-slate-400 mt-3">
              — A CareLink caregiver
            </p>
          </div>
        </div>

        {/* ============ FINAL CTA ============ */}
        <div className="relative overflow-hidden bg-gradient-to-br from-cyan-600 to-teal-600 rounded-3xl p-8 sm:p-12 text-center text-white shadow-xl shadow-cyan-900/10">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-16 -left-8 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>

          <div className="relative max-w-2xl mx-auto">
            <Heart
              size={48}
              className="mx-auto mb-5 text-cyan-100"
              strokeWidth={1.4}
            />
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              {stats.verificationStatus === "approved"
                ? "You're ready to accept bookings"
                : "Ready to start your caregiving journey?"}
            </h2>
            <p className="text-cyan-50 mt-3 leading-7">
              {stats.verificationStatus === "approved"
                ? "Check your job requests to see if any families are waiting for a caregiver like you."
                : "Complete your profile and get verified to start receiving booking requests from families nearby."}
            </p>
            <Link
              to={
                stats.verificationStatus === "approved"
                  ? "/caregiver/job-requests"
                  : "/caregiver/profile"
              }
              className="inline-flex items-center gap-2 mt-7 bg-white text-cyan-800 px-7 py-3.5 rounded-xl font-bold hover:bg-cyan-50 transition shadow-md"
            >
              {stats.verificationStatus === "approved"
                ? "View Job Requests"
                : "Complete Your Profile"}
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>

        {/* Footer note */}
        <p className="text-center text-xs text-slate-400 mt-12">
          CareLink — Connecting families with trusted caregivers
        </p>

      </div>
    </div>
  );
}

export default CaregiverDashboard;