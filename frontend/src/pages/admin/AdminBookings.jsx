import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  RefreshCw,
  Search,
} from "lucide-react";

import { getAllBookings } from "../../services/admin.service";

const STATUS_STYLES = {
  pending: "bg-yellow-100 text-yellow-700",
  accepted: "bg-blue-100 text-blue-700",
  in_progress: "bg-teal-100 text-teal-700",
  completed: "bg-green-100 text-green-700",
  rejected: "bg-red-100 text-red-700",
  cancelled: "bg-slate-200 text-slate-600",
};

const STATUS_LABELS = {
  pending: "Pending",
  accepted: "Accepted",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

function AdminBookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [statusFilter, setStatusFilter] = useState("");
  const [search, setSearch] = useState("");

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");

      const params = {};
      if (statusFilter) params.status = statusFilter;
      if (search.trim()) params.search = search.trim();

      const data = await getAllBookings(params);
      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load bookings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, [statusFilter]);

  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    accepted: bookings.filter((b) => b.status === "accepted").length,
    in_progress: bookings.filter((b) => b.status === "in_progress").length,
    completed: bookings.filter((b) => b.status === "completed").length,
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
            <h1 className="text-2xl font-bold text-slate-900">
              All Bookings
            </h1>
            <p className="text-slate-500 mt-2 text-sm">
              Monitor every booking across the platform.
            </p>
          </div>

          <button
            onClick={loadBookings}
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

        {/* Status tabs */}
        <div className="flex flex-wrap gap-2 mb-4">
          {[
            { key: "", label: "All", count: counts.all },
            { key: "pending", label: "Pending", count: counts.pending },
            { key: "accepted", label: "Accepted", count: counts.accepted },
            {
              key: "in_progress",
              label: "In Progress",
              count: counts.in_progress,
            },
            { key: "completed", label: "Completed", count: counts.completed },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setStatusFilter(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                statusFilter === tab.key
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
              if (e.key === "Enter") loadBookings();
            }}
            placeholder="Search by customer, caregiver or recipient… (press Enter)"
            className="w-full pl-11 pr-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-violet-700 focus:ring-2 focus:ring-violet-100 bg-white"
          />
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <Loader2 size={36} className="animate-spin text-violet-700" />
            <p className="mt-4 font-medium">Loading bookings...</p>
          </div>
        )}

        {!loading && bookings.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="bg-violet-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar size={28} className="text-violet-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              No bookings found
            </h3>
            <p className="text-slate-500 mt-2 text-sm">
              Try a different filter or search term.
            </p>
          </div>
        )}

        {!loading && bookings.length > 0 && (
          <div className="space-y-3">
            {bookings.map((b) => {
              const statusStyle =
                STATUS_STYLES[b.status] || STATUS_STYLES.pending;
              const statusLabel =
                STATUS_LABELS[b.status] || b.status;

              const custName = b.customerId?.name || "Customer";
              const careName = b.caregiverId?.name || "Caregiver";
              const recName = b.careRecipientId?.name || "Recipient";

              return (
                <div
                  key={b._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <p className="text-sm text-slate-500">
                        <span className="font-semibold text-slate-800">
                          {custName}
                        </span>{" "}
                        →{" "}
                        <span className="font-semibold text-slate-800">
                          {careName}
                        </span>
                      </p>
                      <p className="text-xs text-slate-500 mt-1">
                        For {recName} · {b.serviceType?.replace(/_/g, " ")}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusStyle}`}
                    >
                      {statusLabel}
                    </span>
                  </div>

                  <div className="grid sm:grid-cols-3 gap-2 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={14} className="text-slate-400" />
                      {new Date(b.bookingDate).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={14} className="text-slate-400" />
                      {b.startTime} – {b.endTime}
                    </div>
                    <div className="flex items-center gap-2">
                      <MapPin size={14} className="text-slate-400" />
                      <span className="truncate">{b.serviceAddress}</span>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-slate-100 flex justify-between text-sm">
                    <span className="text-slate-500">
                      Created{" "}
                      {new Date(b.createdAt).toLocaleDateString()}
                    </span>
                    <span className="font-bold text-violet-800">
                      ₹{b.totalAmount}
                    </span>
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

export default AdminBookings;