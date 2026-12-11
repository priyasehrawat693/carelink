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
  RefreshCw,
  X,
  Star,
} from "lucide-react";

import {
  getMyCustomerBookings,
  cancelBooking,
} from "../../services/booking.service";
import { createReview } from "../../services/review.service";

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

const CANCELLABLE_STATUSES = ["pending", "accepted"];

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

function Bookings() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Filter by status tab
  const [filter, setFilter] = useState("all");

  // Cancellation modal state
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [cancelTargetId, setCancelTargetId] = useState(null);
  const [cancelReason, setCancelReason] = useState("");
  const [cancelling, setCancelling] = useState(false);

  // Review modal state
  const [reviewModalOpen, setReviewModalOpen] = useState(false);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [reviewRating, setReviewRating] = useState(0);
  const [reviewComment, setReviewComment] = useState("");
  const [submittingReview, setSubmittingReview] = useState(false);

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");
      const data = await getMyCustomerBookings();
      setBookings(data.bookings || []);
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to load your bookings."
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

  // ---------- Cancel handlers ----------
  function openCancelModal(id) {
    setCancelTargetId(id);
    setCancelReason("");
    setCancelModalOpen(true);
  }

  function closeCancelModal() {
    setCancelModalOpen(false);
    setCancelTargetId(null);
    setCancelReason("");
  }

  async function handleCancel() {
    if (!cancelTargetId) return;

    clearMessages();
    try {
      setCancelling(true);
      await cancelBooking(cancelTargetId, cancelReason.trim());
      setSuccess("Booking cancelled.");
      closeCancelModal();
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to cancel booking."
      );
    } finally {
      setCancelling(false);
    }
  }

  // ---------- Review handlers ----------
  function openReviewModal(booking) {
    setReviewTarget(booking);
    setReviewRating(0);
    setReviewComment("");
    setReviewModalOpen(true);
  }

  function closeReviewModal() {
    setReviewModalOpen(false);
    setReviewTarget(null);
    setReviewRating(0);
    setReviewComment("");
  }

  async function handleSubmitReview() {
    if (!reviewTarget || reviewRating < 1) {
      setError("Please select a rating (1–5 stars).");
      return;
    }

    clearMessages();
    try {
      setSubmittingReview(true);

      await createReview({
        bookingId: reviewTarget._id,
        rating: reviewRating,
        comment: reviewComment.trim(),
      });

      setSuccess("Thank you! Your review has been submitted.");
      closeReviewModal();
      await loadBookings();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to submit review."
      );
    } finally {
      setSubmittingReview(false);
    }
  }

  // Filtered list
  const filteredBookings =
    filter === "all"
      ? bookings
      : bookings.filter((b) => b.status === filter);

  // Counts per status for tabs
  const counts = {
    all: bookings.length,
    pending: bookings.filter((b) => b.status === "pending").length,
    accepted: bookings.filter((b) => b.status === "accepted").length,
    in_progress: bookings.filter((b) => b.status === "in_progress").length,
    completed: bookings.filter((b) => b.status === "completed").length,
    cancelled: bookings.filter((b) => b.status === "cancelled").length,
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading your bookings...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/customer/dashboard"
          className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              My Bookings
            </h1>
            <p className="text-slate-500 mt-2 text-sm">
              Track your booking requests and manage active jobs.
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
            { key: "all", label: "All" },
            { key: "pending", label: "Pending" },
            { key: "accepted", label: "Accepted" },
            { key: "in_progress", label: "In Progress" },
            { key: "completed", label: "Completed" },
            { key: "cancelled", label: "Cancelled" },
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
              {filter === "all"
                ? "Once you book a caregiver, your bookings will appear here."
                : "Try a different tab, or create a new booking."}
            </p>
            {filter === "all" && (
              <Link
                to="/find-caregiver"
                className="mt-5 inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm"
              >
                Find a Caregiver
              </Link>
            )}
          </div>
        )}

        {/* Booking list */}
        {filteredBookings.length > 0 && (
          <div className="space-y-4">
            {filteredBookings.map((booking) => {
              const statusStyle =
                STATUS_STYLES[booking.status] || STATUS_STYLES.pending;
              const canCancel = CANCELLABLE_STATUSES.includes(
                booking.status
              );
              const canReview = booking.status === "completed";

              const caregiverName =
                booking.caregiverId?.name || "Caregiver";
              const recipientName =
                booking.careRecipientId?.name || "Care Recipient";

              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {SERVICE_LABELS[booking.serviceType] ||
                          booking.serviceType}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        With{" "}
                        <span className="font-semibold text-slate-700">
                          {caregiverName}
                        </span>{" "}
                        · For{" "}
                        <span className="font-semibold text-slate-700">
                          {recipientName}
                        </span>
                      </p>
                    </div>

                    <span
                      className={`text-xs font-bold px-3 py-1.5 rounded-full ${statusStyle.badge}`}
                    >
                      {statusStyle.label}
                    </span>
                  </div>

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
                      {canCancel && (
                        <button
                          onClick={() => openCancelModal(booking._id)}
                          className="inline-flex items-center gap-1.5 text-sm text-red-600 hover:text-red-700 font-semibold px-3 py-1.5 rounded-lg hover:bg-red-50"
                        >
                          <XCircle size={15} />
                          Cancel Booking
                        </button>
                      )}

                      {canReview && (
                        <button
                          onClick={() => openReviewModal(booking)}
                          className="inline-flex items-center gap-1.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 font-semibold px-3 py-1.5 rounded-lg text-sm"
                        >
                          <Star size={15} />
                          Leave Review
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

      {/* Cancel modal */}
      {cancelModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Cancel booking?
              </h3>
              <button
                onClick={closeCancelModal}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-3">
              Optionally tell the caregiver why you're cancelling. The
              caregiver will be notified.
            </p>

            <textarea
              value={cancelReason}
              onChange={(e) => setCancelReason(e.target.value)}
              rows={3}
              placeholder="Reason (optional)"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={closeCancelModal}
                className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
              >
                Keep Booking
              </button>
              <button
                onClick={handleCancel}
                disabled={cancelling}
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold"
              >
                {cancelling ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Cancelling...
                  </>
                ) : (
                  "Confirm Cancel"
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Review modal */}
      {reviewModalOpen && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Leave a Review
              </h3>
              <button
                onClick={closeReviewModal}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-4">
              How was your experience with{" "}
              <span className="font-semibold">
                {reviewTarget?.caregiverId?.name || "this caregiver"}
              </span>
              ?
            </p>

            {/* Star rating */}
            <div className="flex gap-1 mb-4">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-1"
                >
                  <Star
                    size={32}
                    className={
                      star <= reviewRating
                        ? "text-yellow-500 fill-yellow-500"
                        : "text-slate-300"
                    }
                  />
                </button>
              ))}
            </div>

            <textarea
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              rows={4}
              placeholder="Share your experience (optional)"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={closeReviewModal}
                className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleSubmitReview}
                disabled={submittingReview || reviewRating < 1}
                className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 disabled:cursor-not-allowed text-white px-5 py-2.5 rounded-xl font-semibold"
              >
                {submittingReview ? (
                  <>
                    <Loader2 size={16} className="animate-spin" />
                    Submitting...
                  </>
                ) : (
                  "Submit Review"
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Bookings;