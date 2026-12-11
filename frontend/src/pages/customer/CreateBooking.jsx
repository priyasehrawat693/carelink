import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  CheckCircle,
  AlertCircle,
  Calendar,
  Clock,
  MapPin,
  UserRound,
  BriefcaseBusiness,
} from "lucide-react";

import { getPublicCaregiverProfile } from "../../services/caregiver.service";
import { getCareRecipients } from "../../services/careRecipient.service";
import { createBooking } from "../../services/booking.service";

// Must match backend enum exactly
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

function CreateBooking() {
  const { caregiverId } = useParams();
  const navigate = useNavigate();

  // Loaded data
  const [caregiver, setCaregiver] = useState(null);
  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  // Form state
  const [formData, setFormData] = useState({
    careRecipientId: "",
    serviceType: "",
    bookingDate: "",
    startTime: "",
    endTime: "",
    serviceAddress: "",
    careInstructions: "",
  });

  // UI state
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [success, setSuccess] = useState(false);

  // Load caregiver + recipients on mount
  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        setLoading(true);
        setLoadError("");

        // Fetch caregiver profile and care recipients in parallel
        const [caregiverData, recipientsData] = await Promise.all([
          getPublicCaregiverProfile(caregiverId),
          getCareRecipients(),
        ]);

        if (cancelled) return;

        setCaregiver(caregiverData.profile || null);
        const list = recipientsData.recipients || [];
        setRecipients(list);

        // Pre-select first recipient if any
        if (list.length > 0) {
          setFormData((prev) => ({
            ...prev,
            careRecipientId: list[0]._id,
          }));
        }

        // Pre-select service type if caregiver only offers one
        if (
          caregiverData.profile &&
          caregiverData.profile.serviceTypes &&
          caregiverData.profile.serviceTypes.length === 1
        ) {
          setFormData((prev) => ({
            ...prev,
            serviceType: caregiverData.profile.serviceTypes[0],
          }));
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(
            err.response?.data?.message ||
              "Unable to load booking details. Please try again."
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [caregiverId]);

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  // Calculate display amount (backend recalculates; this is just for UI)
  const displayAmount = (() => {
    if (!caregiver || !formData.startTime || !formData.endTime) return 0;
    if (formData.endTime <= formData.startTime) return 0;

    const [sh, sm] = formData.startTime.split(":").map(Number);
    const [eh, em] = formData.endTime.split(":").map(Number);
    const startMinutes = sh * 60 + sm;
    const endMinutes = eh * 60 + em;
    const durationHours = (endMinutes - startMinutes) / 60;

    return Math.max(0, durationHours * caregiver.hourlyRate);
  })();

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitError("");

    // Client-side validation
    if (!formData.careRecipientId) {
      setSubmitError("Please select a care recipient.");
      return;
    }
    if (!formData.serviceType) {
      setSubmitError("Please select a service type.");
      return;
    }
    if (!formData.bookingDate) {
      setSubmitError("Please select a booking date.");
      return;
    }
    if (!formData.startTime || !formData.endTime) {
      setSubmitError("Please set both start and end times.");
      return;
    }
    if (formData.endTime <= formData.startTime) {
      setSubmitError("End time must be after start time.");
      return;
    }
    if (!formData.serviceAddress.trim()) {
      setSubmitError("Please enter the service address.");
      return;
    }

    try {
      setSubmitting(true);

      await createBooking({
        caregiverId,
        careRecipientId: formData.careRecipientId,
        serviceType: formData.serviceType,
        bookingDate: formData.bookingDate,
        startTime: formData.startTime,
        endTime: formData.endTime,
        serviceAddress: formData.serviceAddress.trim(),
        careInstructions: formData.careInstructions.trim(),
      });

      setSuccess(true);

      // Redirect to bookings list after a short delay
      setTimeout(() => {
        navigate("/customer/bookings");
      }, 1800);
    } catch (err) {
      setSubmitError(
        err.response?.data?.message ||
          "Unable to create booking. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  // ---------- Loading ----------
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Preparing booking form...</p>
      </div>
    );
  }

  // ---------- Load error ----------
  if (loadError || !caregiver) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
        <div className="max-w-2xl mx-auto">
          <div className="bg-white rounded-2xl p-10 border border-slate-100 shadow-sm text-center">
            <div className="bg-red-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <AlertCircle size={28} className="text-red-500" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">
              Cannot create booking
            </h1>
            <p className="text-slate-500 mt-3">
              {loadError || "Caregiver profile not available."}
            </p>
            <Link
              to="/find-caregiver"
              className="inline-flex items-center gap-2 mt-6 bg-teal-700 hover:bg-teal-800 text-white px-6 py-3 rounded-xl font-semibold"
            >
              <ArrowLeft size={16} />
              Back to Find Caregiver
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Success ----------
  if (success) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white rounded-2xl p-10 border border-slate-100 shadow-sm text-center max-w-md">
          <div className="bg-green-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-5">
            <CheckCircle size={36} className="text-green-600" />
          </div>
          <h1 className="text-2xl font-bold text-slate-900">
            Booking request sent!
          </h1>
          <p className="text-slate-500 mt-3">
            {caregiver.userId?.name || "The caregiver"} has been notified. You'll
            get an update when they respond. Redirecting to your bookings...
          </p>
          <div className="mt-6 flex justify-center">
            <Loader2 size={22} className="animate-spin text-teal-700" />
          </div>
        </div>
      </div>
    );
  }

  // ---------- No recipients ----------
  if (recipients.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
        <div className="max-w-2xl mx-auto">
          <Link
            to={`/caregiver/${caregiverId}/public`}
            className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900 mb-6"
          >
            <ArrowLeft size={16} />
            Back to Profile
          </Link>

          <div className="bg-white rounded-2xl p-10 border border-slate-100 shadow-sm text-center">
            <div className="bg-teal-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-5">
              <UserRound size={28} className="text-teal-700" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800">
              Add a care recipient first
            </h1>
            <p className="text-slate-500 mt-3 max-w-md mx-auto">
              Before booking a caregiver, add the person who needs care — a
              child, parent, or anyone else.
            </p>
            <Link
              to="/customer/care-recipients"
              className="inline-flex items-center gap-2 mt-6 bg-teal-700 hover:bg-teal-800 text-white px-6 py-3 rounded-xl font-semibold"
            >
              <UserRound size={16} />
              Add Care Recipient
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ---------- Main form ----------
  const caregiverName = caregiver.userId?.name || "Caregiver";
  const offeredServices = caregiver.serviceTypes || [];

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-3xl mx-auto">

        <Link
          to={`/caregiver/${caregiverId}/public`}
          className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Profile
        </Link>

        <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm mb-6">
          <h1 className="text-2xl font-bold text-slate-900">
            Book {caregiverName}
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            Fill in the details below. {caregiverName} will review and accept or
            reject the request.
          </p>

          <div className="flex flex-wrap gap-4 mt-4 text-sm text-slate-600">
            <span className="flex items-center gap-1.5">
              <BriefcaseBusiness size={15} />
              {caregiver.experience}{" "}
              {caregiver.experience === 1 ? "year" : "years"} experience
            </span>
            <span className="font-semibold text-teal-800">
              ₹{caregiver.hourlyRate}/hour
            </span>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-5"
        >

          {submitError && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {submitError}
            </div>
          )}

          {/* Care recipient */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Who needs care? *
            </label>
            <select
              name="careRecipientId"
              value={formData.careRecipientId}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            >
              {recipients.map((r) => (
                <option key={r._id} value={r._id}>
                  {r.name} ({r.relationshipWithCustomer})
                </option>
              ))}
            </select>
            <Link
              to="/customer/care-recipients"
              className="text-xs text-teal-700 font-semibold hover:underline mt-2 inline-block"
            >
              + Add another recipient
            </Link>
          </div>

          {/* Service type */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Service Type *
            </label>
            <select
              name="serviceType"
              value={formData.serviceType}
              onChange={handleChange}
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            >
              <option value="">Select a service</option>
              {offeredServices.map((type) => (
                <option key={type} value={type}>
                  {SERVICE_LABELS[type] || type}
                </option>
              ))}
            </select>
            {offeredServices.length === 0 && (
              <p className="text-xs text-red-600 mt-2">
                This caregiver has not listed any services yet.
              </p>
            )}
          </div>

          {/* Date */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <Calendar size={15} />
              Booking Date *
            </label>
            <input
              type="date"
              name="bookingDate"
              value={formData.bookingDate}
              onChange={handleChange}
              min={new Date().toISOString().slice(0, 10)}
              required
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
            />
          </div>

          {/* Start / end time */}
          <div className="grid sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <Clock size={15} />
                Start Time *
              </label>
              <input
                type="time"
                name="startTime"
                value={formData.startTime}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
                <Clock size={15} />
                End Time *
              </label>
              <input
                type="time"
                name="endTime"
                value={formData.endTime}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          {/* Live amount preview */}
          {displayAmount > 0 && (
            <div className="bg-teal-50 border border-teal-200 rounded-xl p-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-teal-900">
                Estimated total
              </span>
              <span className="text-xl font-bold text-teal-900">
                ₹{displayAmount.toFixed(2)}
              </span>
            </div>
          )}

          {/* Address */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2 flex items-center gap-2">
              <MapPin size={15} />
              Service Address *
            </label>
            <textarea
              name="serviceAddress"
              value={formData.serviceAddress}
              onChange={handleChange}
              rows={2}
              required
              placeholder="Where should the caregiver come?"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
            />
          </div>

          {/* Instructions */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Care Instructions
            </label>
            <textarea
              name="careInstructions"
              value={formData.careInstructions}
              onChange={handleChange}
              rows={4}
              placeholder="Any specific instructions for this visit..."
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white px-7 py-4 rounded-xl font-bold transition shadow-md"
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Sending request...
              </>
            ) : (
              "Send Booking Request"
            )}
          </button>

        </form>
      </div>
    </div>
  );
}

export default CreateBooking;