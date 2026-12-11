import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Users,
  Search,
  RefreshCw,
  AlertCircle,
  UserRound,
  BriefcaseBusiness,
  ShieldCheck,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";

import { getAllUsers } from "../../services/admin.service";

const ROLE_LABELS = {
  customer: "Customer",
  caregiver: "Caregiver",
  admin: "Admin",
};

const VERIFICATION_STYLES = {
  approved: {
    label: "Approved",
    badge: "bg-green-100 text-green-700",
    icon: CheckCircle,
  },
  pending: {
    label: "Pending",
    badge: "bg-yellow-100 text-yellow-700",
    icon: Clock,
  },
  rejected: {
    label: "Rejected",
    badge: "bg-red-100 text-red-700",
    icon: XCircle,
  },
  none: {
    label: "Not Submitted",
    badge: "bg-slate-200 text-slate-600",
    icon: AlertCircle,
  },
};

function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [roleFilter, setRoleFilter] = useState("");
  const [search, setSearch] = useState("");

  async function loadUsers() {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (roleFilter) params.role = roleFilter;
      if (search.trim()) params.search = search.trim();

      const data = await getAllUsers(params);
      setUsers(data.users || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load users."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, [roleFilter]);

  const counts = {
    all: users.length,
    customer: users.filter((u) => u.role === "customer").length,
    caregiver: users.filter((u) => u.role === "caregiver").length,
    admin: users.filter((u) => u.role === "admin").length,
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-6xl mx-auto">

        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-violet-700 font-semibold text-sm hover:text-violet-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Manage Users</h1>
            <p className="text-slate-500 mt-2 text-sm">
              View all registered users on the CareLink platform.
            </p>
          </div>

          <button
            onClick={loadUsers}
            className="inline-flex items-center gap-2 bg-white border border-slate-200 px-4 py-2.5 rounded-xl font-semibold text-sm text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw size={15} />
            Refresh
          </button>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm mb-5 flex items-start gap-2">
            <AlertCircle size={18} className="shrink-0 mt-0.5" />
            {error}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { key: "", label: "All", count: counts.all },
            { key: "customer", label: "Customers", count: counts.customer },
            { key: "caregiver", label: "Caregivers", count: counts.caregiver },
            { key: "admin", label: "Admins", count: counts.admin },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setRoleFilter(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                roleFilter === tab.key
                  ? "bg-violet-700 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative mb-6">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") loadUsers();
            }}
            placeholder="Search by name, email or phone… (press Enter)"
            className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-violet-700 focus:ring-2 focus:ring-violet-100 bg-white"
          />
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 size={36} className="animate-spin text-violet-700" />
            <p className="mt-4 font-medium">Loading users...</p>
          </div>
        )}

        {!loading && users.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="bg-violet-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Users size={28} className="text-violet-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">No users found</h3>
            <p className="text-slate-500 mt-2 text-sm">
              Try a different filter or search term.
            </p>
          </div>
        )}

        {!loading && users.length > 0 && (
          <div className="space-y-3">
            {users.map((u) => {
              const initial = (u.name || "?").charAt(0).toUpperCase();
              const roleIcon =
                u.role === "customer"
                  ? UserRound
                  : u.role === "caregiver"
                  ? BriefcaseBusiness
                  : ShieldCheck;
              const RoleIcon = roleIcon;

              const vKey =
                u.role === "caregiver"
                  ? u.verificationStatus || "none"
                  : "none";
              const vStyle =
                VERIFICATION_STYLES[vKey] || VERIFICATION_STYLES.none;
              const VIcon = vStyle.icon;

              return (
                <div
                  key={u._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <div className="bg-violet-100 w-12 h-12 rounded-full flex items-center justify-center text-violet-800 font-bold text-lg">
                        {initial}
                      </div>
                      <div>
                        <h3 className="text-lg font-bold text-slate-800">
                          {u.name}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {u.email}
                          {u.phone && ` · ${u.phone}`}
                        </p>
                        <div className="flex flex-wrap gap-2 mt-2">
                          <span className="inline-flex items-center gap-1.5 bg-slate-100 text-slate-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                            <RoleIcon size={12} />
                            {ROLE_LABELS[u.role] || u.role}
                          </span>
                          {u.role === "caregiver" && (
                            <span
                              className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${vStyle.badge}`}
                            >
                              <VIcon size={12} />
                              {vStyle.label}
                            </span>
                          )}
                          {!u.isActive && (
                            <span className="inline-flex items-center gap-1.5 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                              Inactive
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right text-xs text-slate-500">
                      <p>
                        Joined{" "}
                        {new Date(u.createdAt).toLocaleDateString()}
                      </p>
                      {u.role === "caregiver" &&
                        u.averageRating > 0 && (
                          <p className="mt-1">
                            ⭐ {u.averageRating.toFixed(1)} (
                            {u.totalReviews} review
                            {u.totalReviews === 1 ? "" : "s"})
                          </p>
                        )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

export default AdminUsers;