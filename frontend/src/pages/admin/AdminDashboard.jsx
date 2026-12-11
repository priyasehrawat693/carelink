import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  ShieldCheck,
  Users,
  Calendar,
  LogOut,
  ArrowRight,
  Sparkles,
  Clock,
  CheckCircle,
  Star,
  TrendingUp,
  AlertCircle,
  Activity,
  Award,
  UserCheck,
  Heart,
} from "lucide-react";

import { getPendingDocuments } from "../../services/admin.service";

function AdminDashboard() {
  const { user, logout } = useAuth();

  // Live stats — fail silently if endpoints aren't available
  const [stats, setStats] = useState({
    pendingDocuments: 0,
  });
  const [loadingStats, setLoadingStats] = useState(true);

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
        const data = await getPendingDocuments().catch(() => ({
          count: 0,
        }));

        if (!cancelled) {
          setStats({
            pendingDocuments: data.count || 0,
          });
        }
      } catch (err) {
        // Ignore — stats are cosmetic
      } finally {
        if (!cancelled) {
          setLoadingStats(false);
        }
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

  const adminCards = [
    {
      to: "/admin/verify",
      icon: ShieldCheck,
      title: "Verify Caregivers",
      description:
        "Review caregiver identity and qualification documents. Approve their profiles so they can start receiving bookings.",
      accent: "from-violet-500 to-purple-500",
      bg: "bg-violet-50",
      iconColor: "text-violet-700",
      cta: "Review documents",
      badge: stats.pendingDocuments > 0 ? stats.pendingDocuments : null,
    },
    {
      to: "/admin/users",
      icon: Users,
      title: "Manage Users",
      description:
        "View all customers and caregivers registered on the platform. Monitor activity and account status.",
      accent: "from-slate-500 to-slate-600",
      bg: "bg-slate-100",
      iconColor: "text-slate-700",
      cta: "View users",
      badge: null,
    },
    {
      to: "/admin/bookings",
      icon: Calendar,
      title: "All Bookings",
      description:
        "Monitor every booking across the platform — pending, accepted, in progress, and completed jobs.",
      accent: "from-blue-500 to-indigo-500",
      bg: "bg-blue-50",
      iconColor: "text-blue-700",
      cta: "View bookings",
      badge: null,
    },
  ];

  const quickActions = [
    {
      icon: ShieldCheck,
      title: "Verify a caregiver",
      description:
        "Pending documents need review. Approve them to unlock their profile for customers.",
      to: "/admin/verify",
      buttonText: "Review now",
      highlight: stats.pendingDocuments > 0,
    },
    {
      icon: Users,
      title: "Platform overview",
      description:
        "See who's registered, what they've booked, and how the platform is being used.",
      to: "/admin/users",
      buttonText: "Open users",
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* ============ HEADER ============ */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-violet-50 p-2 rounded-xl">
              <Heart size={22} className="text-violet-600" />
            </div>
            <span className="text-xl font-bold text-slate-800">
              Care<span className="text-violet-600">Link</span>
            </span>
            <span className="hidden sm:inline-block ml-2 text-[10px] font-bold tracking-widest text-slate-400 uppercase border border-slate-200 px-2 py-0.5 rounded">
              Admin
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div className="bg-violet-100 w-9 h-9 rounded-full flex items-center justify-center text-violet-800 font-bold">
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
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-800 via-slate-900 to-violet-900 p-8 sm:p-12 lg:p-16 text-white shadow-2xl shadow-slate-900/20 mb-12">
          {/* Decorative blobs */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-violet-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>

          <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white border border-white/20 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-6">
                <Sparkles size={14} />
                {getGreeting()}, {firstName}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
                Keep CareLink
                <br />
                <span className="text-violet-200">running smoothly.</span>
              </h1>

              <p className="text-slate-300 mt-5 text-base sm:text-lg leading-8 max-w-xl">
                Every caregiver and family on the platform depends on you.
                Review documents, approve profiles, and keep the marketplace
                safe and active.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <Link
                  to="/admin/verify"
                  className="inline-flex items-center gap-2 bg-white text-violet-800 px-6 py-3.5 rounded-xl font-bold hover:bg-violet-50 transition shadow-lg shadow-violet-900/20"
                >
                  Review Pending Documents
                  {stats.pendingDocuments > 0 && (
                    <span className="bg-violet-600 text-white text-xs font-bold px-2 py-0.5 rounded-full">
                      {stats.pendingDocuments}
                    </span>
                  )}
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/admin/users"
                  className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-white/20 transition"
                >
                  Manage Users
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-8 text-sm text-slate-300">
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={15} className="text-violet-300" />
                  Admin control panel
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={15} className="text-violet-300" />
                  Full platform visibility
                </span>
              </div>
            </div>

            {/* Floating stats card */}
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4">
                <p className="text-xs font-bold tracking-widest text-violet-200 uppercase">
                  Platform Status
                </p>

                <div className="flex items-center gap-3">
                  <div className="bg-white/15 p-3 rounded-xl">
                    <ShieldCheck size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">
                      {loadingStats ? "…" : stats.pendingDocuments}
                    </p>
                    <p className="text-xs text-violet-200">
                      Pending Verification
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white/15 p-3 rounded-xl">
                    <Activity size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">Active</p>
                    <p className="text-xs text-violet-200">
                      Platform Status
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/20">
                  <p className="text-xs text-violet-200 leading-5">
                    Caregivers cannot appear in searches until their profile
                    is approved. Review documents daily to keep the marketplace
                    moving.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ QUICK ACTIONS / CARDS ============ */}
        <div className="mb-6">
          <p className="text-xs font-bold tracking-widest text-violet-700 uppercase">
            Admin Actions
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            Manage the CareLink platform
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-16">
          {adminCards.map((card) => {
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

                <div className="flex items-start justify-between">
                  <div
                    className={`${card.bg} w-14 h-14 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}
                  >
                    <Icon size={24} className={card.iconColor} />
                  </div>

                  {card.badge !== null && card.badge > 0 && (
                    <span className="bg-red-500 text-white text-xs font-bold px-2.5 py-1 rounded-full">
                      {card.badge} pending
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-bold text-slate-800 mt-5">
                  {card.title}
                </h3>

                <p className="text-sm text-slate-500 mt-2 leading-6">
                  {card.description}
                </p>

                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-violet-700 group-hover:gap-2.5 transition-all">
                  {card.cta}
                  <ArrowRight size={14} />
                </div>
              </Link>
            );
          })}
        </div>

        {/* ============ QUICK ACTIONS PANEL ============ */}
        <div className="mb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold tracking-widest text-violet-700 uppercase">
              Today's Focus
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              What needs your attention
            </h2>
            <p className="text-slate-500 mt-3 leading-7">
              Prioritized actions to keep the platform running smoothly.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-5">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <div
                  key={index}
                  className={`rounded-2xl p-6 sm:p-8 border shadow-sm transition ${
                    action.highlight
                      ? "bg-violet-50 border-violet-200"
                      : "bg-white border-slate-100"
                  }`}
                >
                  <div className="flex items-start gap-4">
                    <div
                      className={`p-3 rounded-xl shrink-0 ${
                        action.highlight
                          ? "bg-violet-600 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      <Icon size={22} />
                    </div>

                    <div className="flex-1">
                      <h4 className="font-bold text-slate-800">
                        {action.title}
                      </h4>
                      <p className="text-sm text-slate-600 mt-2 leading-7">
                        {action.description}
                      </p>
                      <Link
                        to={action.to}
                        className={`inline-flex items-center gap-1.5 mt-4 text-sm font-semibold ${
                          action.highlight
                            ? "text-violet-700"
                            : "text-slate-700"
                        } hover:underline`}
                      >
                        {action.buttonText}
                        <ArrowRight size={14} />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============ RESPONSIBILITIES ============ */}
        <div className="mb-16">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-bold tracking-widest text-violet-700 uppercase">
              Your Responsibilities
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              How admins shape the platform
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                title: "Verify caregivers",
                description:
                  "Review identity and qualification documents so only trusted caregivers reach customers.",
              },
              {
                icon: UserCheck,
                title: "Maintain quality",
                description:
                  "Keep the platform safe by ensuring every caregiver meets the verification standard before going live.",
              },
              {
                icon: Award,
                title: "Support trust",
                description:
                  "Every approval you make strengthens the trust families place in CareLink.",
              },
            ].map((item, i) => {
              const Icon = item.icon;
              return (
                <div
                  key={i}
                  className="relative bg-white rounded-2xl p-7 border border-slate-100 shadow-sm"
                >
                  <div className="bg-violet-50 w-14 h-14 rounded-2xl flex items-center justify-center">
                    <Icon size={24} className="text-violet-700" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-800 mt-5">
                    {item.title}
                  </h3>
                  <p className="text-sm text-slate-500 mt-2 leading-7">
                    {item.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* ============ ALERT / TIP ============ */}
        <div className="grid md:grid-cols-2 gap-5 mb-16">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="bg-violet-50 p-3 rounded-xl shrink-0">
                <Clock size={22} className="text-violet-700" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">
                  Review documents quickly
                </h4>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  Caregivers wait for approval before they can be booked. Fast
                  reviews mean faster earning for them — and more available
                  caregivers for customers.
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
                  Quality over speed
                </h4>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  Rejecting unclear or incomplete documents protects customers
                  from risk. It's better to ask for a resubmission than to
                  approve a caregiver who isn't ready.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ============ EMPTY STATE / PENDING ALERT ============ */}
        {!loadingStats && stats.pendingDocuments > 0 && (
          <div className="relative overflow-hidden bg-gradient-to-br from-amber-500 to-orange-500 rounded-3xl p-8 sm:p-10 text-white shadow-xl mb-16">
            <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>

            <div className="relative flex flex-wrap items-center justify-between gap-5">
              <div className="flex items-start gap-4">
                <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                  <AlertCircle size={26} />
                </div>
                <div>
                  <h3 className="text-xl font-bold">
                    {stats.pendingDocuments} document
                    {stats.pendingDocuments === 1 ? "" : "s"} waiting
                    for review
                  </h3>
                  <p className="text-amber-50 mt-2 text-sm max-w-lg leading-6">
                    Caregivers can't be booked until their verification is
                    approved. Clearing this queue helps the whole platform.
                  </p>
                </div>
              </div>

              <Link
                to="/admin/verify"
                className="inline-flex items-center gap-2 bg-white text-amber-800 px-6 py-3 rounded-xl font-bold hover:bg-amber-50 transition shadow-md whitespace-nowrap"
              >
                Review Now
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        )}

        {/* ============ ALL CAUGHT UP ============ */}
        {!loadingStats && stats.pendingDocuments === 0 && (
          <div className="bg-gradient-to-br from-emerald-500 to-teal-500 rounded-3xl p-8 sm:p-10 text-white shadow-xl mb-16">
            <div className="flex items-start gap-4">
              <div className="bg-white/20 backdrop-blur-sm p-3 rounded-xl">
                <CheckCircle size={26} />
              </div>
              <div>
                <h3 className="text-xl font-bold">
                  All caught up — no pending reviews
                </h3>
                <p className="text-emerald-50 mt-2 text-sm max-w-lg leading-6">
                  Every caregiver who's submitted documents has been reviewed.
                  When new ones come in, they'll appear here.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer note */}
        <p className="text-center text-xs text-slate-400 mt-12">
          CareLink Admin — You're the trust layer of the platform
        </p>

      </div>
    </div>
  );
}

export default AdminDashboard;