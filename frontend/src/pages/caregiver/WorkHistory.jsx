import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Calendar,
  Star,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  UserRound,
} from "lucide-react";

import { getMyCaregiverBookings } from "../../services/booking.service";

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

function WorkHistory() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function loadBookings() {
    try {
      setLoading(true);
      setError("");
      const data = await getMyCaregiverBookings();

      // Only completed bookings are part of work history
      const completed = (data.bookings || []).filter(
        (b) => b.status === "completed"
      );

      setBookings(completed);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your work history."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadBookings();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading your work history...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-4xl mx-auto">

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
              Work History
            </h1>
            <p className="text-slate-500 mt-2 text-sm">
              Your completed jobs. Customers' reviews appear below each one.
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

        {bookings.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="bg-teal-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Calendar size={28} className="text-teal-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              No completed jobs yet
            </h3>
            <p className="text-slate-500 mt-2 text-sm max-w-sm mx-auto">
              Once you complete a job, it will appear here with the customer's review.
            </p>
            <Link
              to="/caregiver/job-requests"
              className="mt-5 inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm"
            >
              View Job Requests
            </Link>
          </div>
        )}

        {bookings.length > 0 && (
          <div className="space-y-4">
            {bookings.map((booking) => {
              const customerName =
                booking.customerId?.name || "Customer";
              const recipient = booking.careRecipientId || {};
              const recipientName = recipient.name || "Care Recipient";

              return (
                <div
                  key={booking._id}
                  className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3 mb-3">
                    <div>
                      <h3 className="text-lg font-bold text-slate-800">
                        {SERVICE_LABELS[booking.serviceType] ||
                          booking.serviceType}
                      </h3>
                      <p className="text-sm text-slate-500 mt-1">
                        For{" "}
                        <span className="font-semibold text-slate-700">
                          {recipientName}
                        </span>{" "}
                        · Client{" "}
                        <span className="font-semibold text-slate-700">
                          {customerName}
                        </span>
                      </p>
                    </div>

                    <span className="text-xs font-bold px-3 py-1.5 rounded-full bg-green-100 text-green-700">
                      Completed
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-4 text-sm text-slate-600">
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
                    <div>
                      <span className="text-slate-500">Amount: </span>
                      <span className="font-bold text-teal-800">
                        ₹{booking.totalAmount}
                      </span>
                    </div>
                  </div>

                  {booking.careInstructions && (
                    <div className="mt-3 p-3 bg-slate-50 rounded-xl text-sm text-slate-600">
                      <span className="font-semibold">Instructions: </span>
                      {booking.careInstructions}
                    </div>
                  )}

                  {booking.completedAt && (
                    <p className="text-xs text-slate-500 mt-3">
                      Completed on{" "}
                      {new Date(booking.completedAt).toLocaleDateString()}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}

export default WorkHistory;