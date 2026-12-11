import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import {
  Search,
  Users,
  Calendar,
  Heart,
  LogOut,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Clock,
  HeartHandshake,
  UserRoundCheck,
  Star,
  CheckCircle,
  Quote,
} from "lucide-react";

import { getMyCustomerBookings } from "../../services/booking.service";
import { getCareRecipients } from "../../services/careRecipient.service";

function CustomerDashboard() {
  const { user, logout } = useAuth();

  // Optional live stats — silently fail if endpoints are unreachable
  const [stats, setStats] = useState({
    bookings: 0,
    recipients: 0,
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
        const [bookingsData, recipientsData] = await Promise.all([
          getMyCustomerBookings().catch(() => ({ bookings: [] })),
          getCareRecipients().catch(() => ({ recipients: [] })),
        ]);

        if (!cancelled) {
          setStats({
            bookings: (bookingsData.bookings || []).length,
            recipients: (recipientsData.recipients || []).length,
          });
        }
      } catch (err) {
        // Ignore — stats are cosmetic
      }
    }

    loadStats();

    return () => {
      cancelled = true;
    };
  }, []);

  // Time-based greeting
  function getGreeting() {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 17) return "Good afternoon";
    return "Good evening";
  }

  const firstName = (user?.name || "there").split(" ")[0];

  const featureCards = [
    {
      to: "/find-caregiver",
      icon: Search,
      title: "Find a Caregiver",
      description:
        "Browse verified caregivers by service type, city and rating. Every profile is reviewed by our team.",
      accent: "from-teal-500 to-cyan-500",
      bg: "bg-teal-50",
      iconColor: "text-teal-700",
      cta: "Browse caregivers",
    },
    {
      to: "/customer/care-recipients",
      icon: Users,
      title: "Care Recipients",
      description:
        "Add and manage the people who need care — children, parents, grandparents or anyone you love.",
      accent: "from-cyan-500 to-blue-500",
      bg: "bg-cyan-50",
      iconColor: "text-cyan-700",
      cta: "Manage recipients",
    },
    {
      to: "/customer/bookings",
      icon: Calendar,
      title: "My Bookings",
      description:
        "Track every booking request, view accepted jobs, and leave reviews once a visit is complete.",
      accent: "from-blue-500 to-indigo-500",
      bg: "bg-blue-50",
      iconColor: "text-blue-700",
      cta: "View bookings",
    },
    {
      to: "/customer/favorites",
      icon: Heart,
      title: "Favorites",
      description:
        "Keep a shortlist of caregivers you love, so rebooking them next time is one click away.",
      accent: "from-rose-500 to-pink-500",
      bg: "bg-rose-50",
      iconColor: "text-rose-700",
      cta: "See favorites",
    },
  ];

  const steps = [
    {
      number: "1",
      title: "Tell us who needs care",
      description:
        "Add the person you're arranging care for — a child, an elderly parent, or yourself after surgery.",
    },
    {
      number: "2",
      title: "Choose your caregiver",
      description:
        "Browse profiles, compare experience and reviews, and send a booking request in seconds.",
    },
    {
      number: "3",
      title: "Relax — care begins",
      description:
        "Once your caregiver accepts, you'll get updates at every step until the visit is complete.",
    },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50">
      {/* ============ HEADER ============ */}
      <div className="bg-white/80 backdrop-blur-md border-b border-slate-100 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-10 py-4 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="bg-teal-50 p-2 rounded-xl">
              <Heart size={22} className="text-teal-600" />
            </div>
            <span className="text-xl font-bold text-slate-800">
              Care<span className="text-teal-600">Link</span>
            </span>
          </Link>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex items-center gap-2">
              <div className="bg-teal-100 w-9 h-9 rounded-full flex items-center justify-center text-teal-800 font-bold">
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
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-teal-700 via-teal-600 to-cyan-600 p-8 sm:p-12 lg:p-16 text-white shadow-2xl shadow-teal-900/20 mb-12">
          {/* Decorative blobs */}
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-cyan-300/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-32 -left-16 w-80 h-80 bg-teal-300/20 rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 left-1/2 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>

          <div className="relative grid lg:grid-cols-[1.4fr_1fr] gap-10 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm text-white border border-white/20 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-6">
                <Sparkles size={14} />
                {getGreeting()}, {firstName}
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold leading-tight tracking-tight">
                Trusted care,
                <br />
                <span className="text-teal-100">right when you need it.</span>
              </h1>

              <p className="text-teal-50 mt-5 text-base sm:text-lg leading-8 max-w-xl">
                Find verified caregivers for children, seniors, and anyone you
                love — all in one place. Simple booking, transparent pricing,
                real reviews.
              </p>

              <div className="flex flex-wrap gap-3 mt-8">
                <Link
                  to="/find-caregiver"
                  className="inline-flex items-center gap-2 bg-white text-teal-800 px-6 py-3.5 rounded-xl font-bold hover:bg-teal-50 transition shadow-lg shadow-teal-900/20"
                >
                  Find a Caregiver
                  <ArrowRight size={17} />
                </Link>

                <Link
                  to="/customer/care-recipients"
                  className="inline-flex items-center gap-2 bg-teal-800/40 backdrop-blur-sm border border-white/30 text-white px-6 py-3.5 rounded-xl font-bold hover:bg-teal-800/60 transition"
                >
                  Add Care Recipient
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 mt-8 text-sm text-teal-100">
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={15} />
                  Verified caregivers
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={15} />
                  Transparent pricing
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle size={15} />
                  Real reviews
                </span>
              </div>
            </div>

            {/* Floating stats card */}
            <div className="hidden lg:block">
              <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6 space-y-4">
                <p className="text-xs font-bold tracking-widest text-teal-100 uppercase">
                  Your Activity
                </p>

                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <Calendar size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.bookings}</p>
                    <p className="text-xs text-teal-100">
                      {stats.bookings === 1 ? "Booking" : "Bookings"}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="bg-white/20 p-3 rounded-xl">
                    <Users size={22} />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{stats.recipients}</p>
                    <p className="text-xs text-teal-100">
                      {stats.recipients === 1
                        ? "Care Recipient"
                        : "Care Recipients"}
                    </p>
                  </div>
                </div>

                <div className="pt-4 border-t border-white/20">
                  <p className="text-xs text-teal-100 leading-5">
                    Every caregiver on CareLink is verified for identity and
                    qualifications before they can be booked.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============ QUICK ACTIONS ============ */}
        <div className="mb-6">
          <p className="text-xs font-bold tracking-widest text-teal-700 uppercase">
            Quick Actions
          </p>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">
            What would you like to do?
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
                {/* Top accent gradient on hover */}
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

                <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-teal-700 group-hover:gap-2.5 transition-all">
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
            <p className="text-xs font-bold tracking-widest text-teal-700 uppercase">
              How CareLink Works
            </p>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-3">
              Three simple steps to care
            </h2>
            <p className="text-slate-500 mt-3 leading-7">
              Finding and booking a caregiver should feel effortless — not
              stressful. Here's how it goes.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {steps.map((step) => (
              <div
                key={step.number}
                className="relative bg-white rounded-2xl p-7 border border-slate-100 shadow-sm"
              >
                <div className="absolute -top-5 left-7 bg-gradient-to-br from-teal-600 to-cyan-600 text-white w-10 h-10 rounded-xl flex items-center justify-center font-bold shadow-lg shadow-teal-600/30">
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

        {/* ============ TRUST / PROMISE ============ */}
        <div className="grid md:grid-cols-2 gap-5 mb-16">
          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="bg-teal-50 p-3 rounded-xl shrink-0">
                <ShieldCheck size={22} className="text-teal-700" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">
                  Verified caregivers only
                </h4>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  Every caregiver submits identity and qualification documents,
                  which our admin team reviews before their profile goes live.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm">
            <div className="flex items-start gap-3">
              <div className="bg-cyan-50 p-3 rounded-xl shrink-0">
                <Clock size={22} className="text-cyan-700" />
              </div>
              <div>
                <h4 className="font-bold text-slate-800">
                  Book in advance
                </h4>
                <p className="text-sm text-slate-500 mt-2 leading-7">
                  Caregivers are most available when you book at least 2–3
                  days ahead. Planning early gets you the best matches.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* ============ TESTIMONIAL / QUOTE ============ */}
        <div className="relative bg-gradient-to-br from-slate-900 to-slate-800 rounded-3xl p-8 sm:p-12 text-white overflow-hidden mb-16">
          <div className="absolute -top-16 -right-16 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl"></div>
          <div className="absolute -bottom-16 -left-16 w-64 h-64 bg-cyan-500/20 rounded-full blur-3xl"></div>

          <div className="relative max-w-3xl mx-auto text-center">
            <Quote size={36} className="mx-auto text-teal-400 mb-5" />
            <p className="text-xl sm:text-2xl leading-relaxed font-medium">
              "Finding a caregiver for my mother used to be exhausting.
              CareLink made it feel simple, safe, and human again."
            </p>
            <div className="flex items-center justify-center gap-1 mt-6 text-yellow-400">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star key={s} size={18} className="fill-yellow-400" />
              ))}
            </div>
            <p className="text-sm text-slate-400 mt-3">
              — A CareLink customer
            </p>
          </div>
        </div>

        {/* ============ FINAL CTA ============ */}
        <div className="relative overflow-hidden bg-gradient-to-br from-teal-600 to-cyan-600 rounded-3xl p-8 sm:p-12 text-center text-white shadow-xl shadow-teal-900/10">
          <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/10 rounded-full blur-2xl"></div>
          <div className="absolute -bottom-16 -left-8 w-56 h-56 bg-white/10 rounded-full blur-2xl"></div>

          <div className="relative max-w-2xl mx-auto">
            <HeartHandshake
              size={48}
              className="mx-auto mb-5 text-teal-100"
              strokeWidth={1.4}
            />
            <h2 className="text-2xl sm:text-3xl font-bold leading-tight">
              Ready to find the right caregiver?
            </h2>
            <p className="text-teal-50 mt-3 leading-7">
              Browse verified profiles and book in minutes. Your loved ones
              deserve the best — and it's one click away.
            </p>
            <Link
              to="/find-caregiver"
              className="inline-flex items-center gap-2 mt-7 bg-white text-teal-800 px-7 py-3.5 rounded-xl font-bold hover:bg-teal-50 transition shadow-md"
            >
              Browse Caregivers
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

export default CustomerDashboard;