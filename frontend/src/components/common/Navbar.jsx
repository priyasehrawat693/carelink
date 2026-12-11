import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  Menu,
  X,
  LogOut,
  LayoutDashboard,
  Search,
  Calendar,
  UserRound,
  ShieldCheck,
} from "lucide-react";

import { useAuth } from "../../context/AuthContext";

function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, isAuthenticated, logout } = useAuth();

  async function handleLogout() {
    try {
      await logout();
    } finally {
      setMenuOpen(false);
      navigate("/login");
    }
  }

  // Which primary links to show based on role
  function getPrimaryLinks() {
    if (!isAuthenticated) {
      return [
        { to: "/", label: "Home", type: "route" },
        { href: "#services", label: "Services", type: "anchor" },
        { href: "#about", label: "About Us", type: "anchor" },
        { href: "#contact", label: "Contact", type: "anchor" },
      ];
    }

    if (user?.role === "customer") {
      return [
        { to: "/find-caregiver", label: "Find Caregiver", type: "route" },
        { to: "/customer/bookings", label: "My Bookings", type: "route" },
        { to: "/customer/care-recipients", label: "Care Recipients", type: "route" },
      ];
    }

    if (user?.role === "caregiver") {
      return [
        { to: "/caregiver/dashboard", label: "Dashboard", type: "route" },
        { to: "/caregiver/job-requests", label: "Job Requests", type: "route" },
        { to: "/caregiver/profile", label: "My Profile", type: "route" },
      ];
    }

    if (user?.role === "admin") {
      return [
        { to: "/admin/dashboard", label: "Admin Dashboard", type: "route" },
        { to: "/admin/verify", label: "Verify Caregivers", type: "route" },
      ];
    }

    return [];
  }

  const primaryLinks = getPrimaryLinks();

  return (
    <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-100">
      <nav className="max-w-7xl mx-auto px-6 lg:px-10 h-20 flex items-center justify-between">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2">
          <div className="bg-teal-50 p-2 rounded-xl">
            <Heart size={27} className="text-teal-600" />
          </div>
          <span className="text-2xl font-bold tracking-tight text-slate-800">
            Care<span className="text-teal-600">Link</span>
          </span>
        </Link>

        {/* Desktop navigation */}
        <div className="hidden md:flex items-center gap-7">
          {primaryLinks.map((link) =>
            link.type === "route" ? (
              <Link
                key={link.to}
                to={link.to}
                className="text-slate-600 hover:text-teal-600 font-medium transition text-sm"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                className="text-slate-600 hover:text-teal-600 font-medium transition text-sm"
              >
                {link.label}
              </a>
            )
          )}
        </div>

        {/* Desktop buttons */}
        <div className="hidden md:flex items-center gap-4">
          {isAuthenticated ? (
            <>
              <div className="flex items-center gap-2 text-sm">
                <div className="bg-teal-100 w-9 h-9 rounded-full flex items-center justify-center text-teal-800 font-bold">
                  {(user?.name || "?").charAt(0).toUpperCase()}
                </div>
                <span className="font-semibold text-slate-700 max-w-[120px] truncate">
                  {user?.name}
                </span>
              </div>

              <button
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-red-600 px-3 py-2 rounded-lg hover:bg-red-50 transition"
              >
                <LogOut size={15} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="font-semibold text-slate-700 hover:text-teal-600 transition text-sm"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="bg-teal-600 text-white px-5 py-2.5 rounded-xl font-semibold hover:bg-teal-700 transition shadow-sm text-sm"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMenuOpen(!menuOpen)}
          className="md:hidden text-slate-700"
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X size={27} /> : <Menu size={27} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-white border-t border-slate-100 px-6 py-5 flex flex-col gap-4">

          {/* Primary links */}
          {primaryLinks.map((link) =>
            link.type === "route" ? (
              <Link
                key={link.to}
                to={link.to}
                onClick={() => setMenuOpen(false)}
                className="text-slate-700 font-medium"
              >
                {link.label}
              </Link>
            ) : (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMenuOpen(false)}
                className="text-slate-700 font-medium"
              >
                {link.label}
              </a>
            )
          )}

          {/* Auth area */}
          {isAuthenticated ? (
            <>
              <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                <div className="bg-teal-100 w-9 h-9 rounded-full flex items-center justify-center text-teal-800 font-bold">
                  {(user?.name || "?").charAt(0).toUpperCase()}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">
                    {user?.name}
                  </p>
                  <p className="text-xs text-slate-500 capitalize">
                    {user?.role}
                  </p>
                </div>
              </div>

              <button
                onClick={handleLogout}
                className="flex items-center justify-center gap-2 bg-red-50 text-red-600 text-center py-3 rounded-xl font-semibold"
              >
                <LogOut size={16} />
                Logout
              </button>
            </>
          ) : (
            <>
              <Link
                to="/login"
                onClick={() => setMenuOpen(false)}
                className="text-slate-700 font-medium pt-3 border-t border-slate-100"
              >
                Login
              </Link>
              <Link
                to="/signup"
                onClick={() => setMenuOpen(false)}
                className="bg-teal-600 text-white text-center py-3 rounded-xl font-semibold"
              >
                Get Started
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}

export default Navbar;