import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Calendar,
  Clock,
  MapPin,
  AlertCircle,
  CheckCircle,
  XCircle,
  Play,
  Flag,
  RefreshCw,
  UserRound,
  X,
} from "lucide-react";

import {
  getMyCaregiverBookings,
  updateBookingStatus,
  startBooking,
  completeBooking,
} from "../../services/booking.service";

const STATUS_STYLES = {
  pending: {
    label: "Pending",
    badge: "bg-yellow-100 text-yellow-700",
  },
  accepted: {
    label: "Accepted",
    badge: "bg-blue-100 text-blue-700",
  },
  in_progress: {
    label: "In Progress",
    badge: "bg-teal-100 text-teal-700",
  },
  completed: {
    label: "Completed",
    badge: "bg-green-100 text-green-700",
  },
  rejected: {
    label: "Rejected",
    badge: "bg-red-100 text-red-700",
  },
  cancelled: {
    label: "Cancelled",
    badge: "bg-slate-200 text-slate-600",
  },
};

const SERVICE_LABELS = {
  child_care: "Child Care",
  elder_care: "Elder Care",
  postnatal_care: "Postnatal Care",
  accident_recovery: "Accident Recovery",
  post_surgery_care: "Post-Surgery Care",
  disability_support: "Disability Support",
  special_needs: "Special Needs",
  other: "Other",
};

function JobRequests() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Tab filter
  const [filter, setFilter] = useState("pending");

  // Per-booking action state
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Reject modal
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [rejectTargetId, setRejectTargetId] = useState(null);

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");
      const data = await getMyCaregiverBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your bookings."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  // Accept a pending booking
  async function handleAccept(bookingId) {
    clearMessages();
    try {
      setActionLoadingId(bookingId);
      await updateBookingStatus(bookingId, "accepted");
      setSuccess("Booking accepted.");
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to accept booking."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Open reject modal
  function openRejectModal(bookingId) {
    setRejectTargetId(bookingId);
    setRejectModalOpen(true);
  }

  function closeRejectModal() {
    setRejectModalOpen(false);
    setRejectTargetId(null);
  }

  // Confirm reject
  async function handleReject() {
    if (!rejectTargetId) return;

    clearMessages();
    try {
      setActionLoadingId(rejectTargetId);
      await updateBookingStatus(rejectTargetId, "rejected");
      setSuccess("Booking rejected.");
      closeRejectModal();
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject booking."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Start an accepted booking
  async function handleStart(bookingId) {
    clearMessages();
    try {
      setActionLoadingId(bookingId);
      await startBooking(bookingId);
      setSuccess("Booking started.");
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to start booking."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Complete an in-progress booking
  async function handleComplete(bookingId) {
    if (!window.confirm("Mark this booking as completed?")) return;

    clearMessages();
    try {
      setActionLoadingId(bookingId);
      await completeBooking(bookingId);
      setSuccess("Booking completed.");
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to complete booking."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Counts for tabs
  const counts = {
    pending: bookings.filter((b) => b.status === "pending").length,
    accepted: bookings.filter((b) => b.status === "accepted").length,
    in_progress: bookings.filter((b) => b.status === "in_progress").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    all: bookings.length,
  };

  // Filtered list
  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter((b) => b.status === filter);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading your job requests...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/caregiver/dashboard"
          className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Job Requests
            </h1>
            <p className="text-slate-500 mt-2 text-sm">
              Accept requests, manage active jobs and complete them when done.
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

        {success && (
          <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-xl text-sm mb-5 flex items-start gap-2">
            <CheckCircle size={18} className="shrink-0 mt-0.5" />
            {success}
          </div>
        )}

        {/* Tabs */}
        <div className="flex flex-wrap gap-2 mb-6">
          {[
            { key: "pending", label: "Pending" },
            { key: "accepted", label: "Accepted" },
            { key: "in_progress", label: "In Progress" },
            { key: "completed", label: "Completed" },
            { key: "all", label: "All" },
          ].map((tab) => (
            <button
              key={tab.key}
              onClick={() => setFilter(tab.key)}
              className={`px-4 py-2 rounded-xl text-sm font-semibold transition ${
                filter === tab.key
                  ? "bg-teal-700 text-white"
                  : "bg-white border border-slate-200 text-slate-600 hover:bg-slate-50"
              }`}
            >
              {tab.label} ({counts[tab.key]})
            </button>
          ))}
        </div>

        {/* Empty state */}
        {filteredBookings.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="bg-teal-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar size={28} className="text-teal-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              {filter === "all"
                ? "No bookings yet"
                : `No ${filter.replace(/_/g, " ")} bookings`}
            </h3>
            <p className="text-slate-500 mt-2 text-sm max-w-sm mx-auto">
              {filter === "pending"
                ? "When customers request your services, their bookings will show up here."
                : "Try a different tab."}
            </p>
          </div>
        )}

        {/* Booking list */}
        {filteredBookings.length > 0 && (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const statusStyle =
                STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
              const actionLoading = actionLoadingId === booking._id;

              const customerName =
                booking.customerId?.name || "Customer";
              const recipient = booking.careRecipientId || {};
              const recipientName = recipient.name || "Care Recipient";

              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
                >
                  {/* Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {SERVICE_LABELS[booking.serviceType] ||
                          booking.serviceType}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        From{" "}
                        <span className="font-semibold text-slate-700">
                          {customerName}
                        </span>{" "}
                        · For{" "}
                        <span className="font-semibold text-slate-700">
                          {recipientName}
                        </span>
                        {recipient.careCategory && (
                          <span className="text-slate-400">
                            {" "}
                            ({recipient.careCategory.replace(/_/g, " ")})
                          </span>
                        )}
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusStyle.badge}`}
                    >
                      {statusStyle.label}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="grid sm:grid-cols-2 gap-3 text-sm text-slate-600">
                    <div className="flex items-center gap-2">
                      <Calendar size={15} className="text-slate-400" />
                      {new Date(booking.bookingDate).toLocaleDateString(
                        undefined,
                        {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                        }
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={15} className="text-slate-400" />
                      {booking.startTime} – {booking.endTime}
                    </div>
                    <div className="flex items-center gap-2 sm:col-span-2">
                      <MapPin size={15} className="text-slate-400" />
                      {booking.serviceAddress}
                    </div>
                  </div>

                  {booking.careInstructions && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-xl text-sm text-slate-600">
                      <span className="font-semibold">Instructions: </span>
                      {booking.careInstructions}
                    </div>
                  )}

                  {booking.cancellationReason && (
                    <div className="mt-3 p-3 bg-red-50 rounded-xl text-sm text-red-700">
                      <span className="font-semibold">
                        Cancellation reason:{" "}
                      </span>
                      {booking.cancellationReason}
                    </div>
                  )}

                  {/* Footer: amount + actions */}
                  <div className="flex flex-wrap items-center justify-between gap-3 mt-4 pt-4 border-t border-slate-100">
                    <div className="text-sm">
                      <span className="text-slate-500">Total: </span>
                      <span className="font-bold text-teal-800">
                        ₹{booking.totalAmount}
                      </span>
                      <span className="text-slate-400 text-xs ml-1">
                        (₹{booking.hourlyRate}/hr)
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {/* Pending: accept / reject */}
                      {booking.status === "pending" && (
                        <>
                          <button
                            onClick={() => handleAccept(booking._id)}
                            disabled={actionLoading}
                            className="inline-flex items-center gap-1.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white px-4 py-2 rounded-lg font-semibold text-sm"
                          >
                            {actionLoading ? (
                              <Loader2 size={15} className="animate-spin" />
                            ) : (
                              <CheckCircle size={15} />
                            )}
                            Accept
                          </button>

                          <button
                            onClick={() => openRejectModal(booking._id)}
                            disabled={actionLoading}
                            className="inline-flex items-center gap-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 px-4 py-2 rounded-lg font-semibold text-sm"
                          >
                            <XCircle size={15} />
                            Reject
                          </button>
                        </>
                      )}

                      {/* Accepted: start */}
                      {booking.status === "accepted" && (
                        <button
                          onClick={() => handleStart(booking._id)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg font-semibold text-sm"
                        >
                          {actionLoading ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Play size={15} />
                          )}
                          Start Job
                        </button>
                      )}

                      {/* In-progress: complete */}
                      {booking.status === "in_progress" && (
                        <button
                          onClick={() => handleComplete(booking._id)}
                          disabled={actionLoading}
                          className="inline-flex items-center gap-1.5 bg-green-600 hover:bg-green-700 disabled:opacity-60 text-white px-4 py-2 rounded-lg font-semibold text-sm"
                        >
                          {actionLoading ? (
                            <Loader2 size={15} className="animate-spin" />
                          ) : (
                            <Flag size={15} />
                          )}
                          Mark Completed
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>

      {/* Reject modal */}
      {rejectModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Reject this booking?
              </h3>
              <button
                onClick={closeRejectModal}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-5">
              The customer will be notified that you declined this request.
            </p>

            <div className="flex justify-end gap-3">
              <button
                onClick={closeRejectModal}
                className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
              >
                Keep Pending
              </button>
              <button
                onClick={handleReject}
                disabled={actionLoadingId === rejectTargetId}
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold"
              >
                {actionLoadingId === rejectTargetId ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Rejecting...
                  </>
                ) : (
                  "Confirm Reject"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default JobRequests;