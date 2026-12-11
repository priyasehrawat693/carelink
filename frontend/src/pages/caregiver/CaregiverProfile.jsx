import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Save,
  Plus,
  X,
  CheckCircle,
  AlertCircle,
} from "lucide-react";

import {
  getMyCaregiverProfile,
  createCaregiverProfile,
  updateCaregiverProfile,
} from "../../services/caregiverSelf.service";

// Must match backend enum exactly
const SERVICE_OPTIONS = [
  { value: "child_care", label: "Child Care" },
  { value: "elder_care", label: "Elder Care" },
  { value: "postnatal_care", label: "Postnatal Care" },
  { value: "accident_recovery", label: "Accident Recovery" },
  { value: "post_surgery_care", label: "Post-Surgery Care" },
  { value: "disability_support", label: "Disability Support" },
  { value: "special_needs", label: "Special Needs" },
  { value: "other", label: "Other" },
];

const DAY_OPTIONS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function CaregiverProfile() {
  // Loading/profile-exists state
  const [loading, setLoading] = useState(true);
  const [profileExists, setProfileExists] = useState(false);
  const [verificationStatus, setVerificationStatus] = useState("pending");

  // Form state
  const [formData, setFormData] = useState({
    experience: "",
    hourlyRate: "",
    about: "",
    serviceTypes: [],
    serviceAreas: [],
    skills: [],
    qualifications: [],
    certifications: [],
    availability: [],
  });

  // UI state
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Small input helpers
  const [newServiceArea, setNewServiceArea] = useState("");
  const [newSkill, setNewSkill] = useState("");
  const [newQualification, setNewQualification] = useState("");
  const [newCertification, setNewCertification] = useState("");

  // Load existing profile (if any)
  useEffect(() => {
    let cancelled = false;

    async function loadProfile() {
      try {
        setLoading(true);
        const data = await getMyCaregiverProfile();

        if (cancelled) return;

        const profile = data.profile;

        if (profile) {
          setProfileExists(true);
          setVerificationStatus(profile.verificationStatus || "pending");
          setFormData({
            experience: profile.experience ?? "",
            hourlyRate: profile.hourlyRate ?? "",
            about: profile.about || "",
            serviceTypes: profile.serviceTypes || [],
            serviceAreas: profile.serviceAreas || [],
            skills: profile.skills || [],
            qualifications: profile.qualifications || [],
            certifications: profile.certifications || [],
            availability: profile.availability || [],
          });
        }
      } catch (err) {
        // 404 = no profile yet — that's fine, not an error
        if (err.response?.status !== 404) {
          if (!cancelled) {
            setError(
              err.response?.data?.message ||
                "Unable to load your profile."
            );
          }
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  // Generic field change
  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  // Toggle a service type
  function toggleServiceType(value) {
    setFormData((prev) => {
      const exists = prev.serviceTypes.includes(value);
      return {
        ...prev,
        serviceTypes: exists
          ? prev.serviceTypes.filter((v) => v !== value)
          : [...prev.serviceTypes, value],
      };
    });
  }

  // Add/remove list items
  function addToList(field, value, setter) {
    const trimmed = value.trim();
    if (!trimmed) return;

    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].includes(trimmed)
        ? prev[field]
        : [...prev[field], trimmed],
    }));

    setter("");
  }

  function removeFromList(field, value) {
    setFormData((prev) => ({
      ...prev,
      [field]: prev[field].filter((v) => v !== value),
    }));
  }

  // Add availability slot
  function addAvailabilitySlot() {
    setFormData((prev) => ({
      ...prev,
      availability: [
        ...prev.availability,
        { day: "Monday", startTime: "09:00", endTime: "17:00" },
      ],
    }));
  }

  function updateAvailabilitySlot(index, field, value) {
    setFormData((prev) => {
      const next = [...prev.availability];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, availability: next };
    });
  }

  function removeAvailabilitySlot(index) {
    setFormData((prev) => ({
      ...prev,
      availability: prev.availability.filter((_, i) => i !== index),
    }));
  }

  // Submit
  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Client-side validation
    if (
      formData.experience === "" ||
      formData.hourlyRate === "" ||
      formData.serviceTypes.length === 0
    ) {
      setError("Experience, hourly rate and at least one service type are required.");
      return;
    }

    try {
      setSaving(true);

      const payload = {
        experience: Number(formData.experience),
        hourlyRate: Number(formData.hourlyRate),
        about: formData.about,
        serviceTypes: formData.serviceTypes,
        serviceAreas: formData.serviceAreas,
        skills: formData.skills,
        qualifications: formData.qualifications,
        certifications: formData.certifications,
        availability: formData.availability,
      };

      if (profileExists) {
        await updateCaregiverProfile(payload);
        setSuccess("Profile updated successfully.");
      } else {
        await createCaregiverProfile(payload);
        setProfileExists(true);
        setSuccess(
          "Profile created! Next: submit your verification documents."
        );
      }
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save your profile. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading your profile...</p>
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

        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm">

          <div className="flex flex-wrap items-start justify-between gap-3 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                {profileExists ? "Your Caregiver Profile" : "Create Your Profile"}
              </h1>
              <p className="text-slate-500 mt-2 text-sm">
                This information helps customers find and trust you.
              </p>
            </div>

            {profileExists && (
              <span
                className={`text-xs font-bold px-3 py-1.5 rounded-full ${
                  verificationStatus === "approved"
                    ? "bg-green-100 text-green-700"
                    : verificationStatus === "rejected"
                    ? "bg-red-100 text-red-700"
                    : "bg-yellow-100 text-yellow-700"
                }`}
              >
                {verificationStatus.toUpperCase()}
              </span>
            )}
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

          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Experience + rate */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Years of Experience *
                </label>
                <input
                  type="number"
                  name="experience"
                  value={formData.experience}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Hourly Rate (₹) *
                </label>
                <input
                  type="number"
                  name="hourlyRate"
                  value={formData.hourlyRate}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>
            </div>

            {/* Service types */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Services You Offer *
              </label>
              <div className="flex flex-wrap gap-2">
                {SERVICE_OPTIONS.map((option) => {
                  const active = formData.serviceTypes.includes(option.value);
                  return (
                    <button
                      type="button"
                      key={option.value}
                      onClick={() => toggleServiceType(option.value)}
                      className={`px-4 py-2 rounded-xl font-medium text-sm transition ${
                        active
                          ? "bg-teal-700 text-white"
                          : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                      }`}
                    >
                      {option.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* About */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                About You
              </label>
              <textarea
                name="about"
                value={formData.about}
                onChange={handleChange}
                rows={4}
                placeholder="Tell customers about your caregiving approach..."
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
              />
            </div>

            {/* Service areas */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Service Areas (cities)
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newServiceArea}
                  onChange={(e) => setNewServiceArea(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addToList("serviceAreas", newServiceArea, setNewServiceArea);
                    }
                  }}
                  placeholder="e.g. Pune"
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    addToList("serviceAreas", newServiceArea, setNewServiceArea)
                  }
                  className="px-4 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.serviceAreas.map((area) => (
                  <span
                    key={area}
                    className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm"
                  >
                    {area}
                    <button
                      type="button"
                      onClick={() => removeFromList("serviceAreas", area)}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Skills */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Skills
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addToList("skills", newSkill, setNewSkill);
                    }
                  }}
                  placeholder="e.g. First aid, patience"
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
                />
                <button
                  type="button"
                  onClick={() => addToList("skills", newSkill, setNewSkill)}
                  className="px-4 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm"
                  >
                    {skill}
                    <button
                      type="button"
                      onClick={() => removeFromList("skills", skill)}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Qualifications */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Qualifications
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newQualification}
                  onChange={(e) => setNewQualification(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addToList("qualifications", newQualification, setNewQualification);
                    }
                  }}
                  placeholder="e.g. BSc Nursing"
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    addToList("qualifications", newQualification, setNewQualification)
                  }
                  className="px-4 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.qualifications.map((q) => (
                  <span
                    key={q}
                    className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm"
                  >
                    {q}
                    <button
                      type="button"
                      onClick={() => removeFromList("qualifications", q)}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Certifications
              </label>
              <div className="flex gap-2 mb-2">
                <input
                  type="text"
                  value={newCertification}
                  onChange={(e) => setNewCertification(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addToList("certifications", newCertification, setNewCertification);
                    }
                  }}
                  placeholder="e.g. CPR certified"
                  className="flex-1 px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 text-sm"
                />
                <button
                  type="button"
                  onClick={() =>
                    addToList("certifications", newCertification, setNewCertification)
                  }
                  className="px-4 bg-teal-700 text-white rounded-xl font-semibold hover:bg-teal-800"
                >
                  Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.certifications.map((c) => (
                  <span
                    key={c}
                    className="inline-flex items-center gap-1 bg-slate-100 text-slate-700 px-3 py-1 rounded-full text-sm"
                  >
                    {c}
                    <button
                      type="button"
                      onClick={() => removeFromList("certifications", c)}
                    >
                      <X size={14} />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Availability */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-sm font-semibold text-slate-700">
                  Availability
                </label>
                <button
                  type="button"
                  onClick={addAvailabilitySlot}
                  className="inline-flex items-center gap-1 text-sm text-teal-700 font-semibold hover:underline"
                >
                  <Plus size={16} />
                  Add Slot
                </button>
              </div>

              {formData.availability.length === 0 && (
                <p className="text-sm text-slate-500 italic">
                  No availability set yet.
                </p>
              )}

              <div className="space-y-2">
                {formData.availability.map((slot, index) => (
                  <div
                    key={index}
                    className="flex flex-wrap items-center gap-2 bg-slate-50 p-3 rounded-xl"
                  >
                    <select
                      value={slot.day}
                      onChange={(e) =>
                        updateAvailabilitySlot(index, "day", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    >
                      {DAY_OPTIONS.map((day) => (
                        <option key={day} value={day}>
                          {day}
                        </option>
                      ))}
                    </select>

                    <input
                      type="time"
                      value={slot.startTime}
                      onChange={(e) =>
                        updateAvailabilitySlot(index, "startTime", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />

                    <span className="text-slate-500">to</span>

                    <input
                      type="time"
                      value={slot.endTime}
                      onChange={(e) =>
                        updateAvailabilitySlot(index, "endTime", e.target.value)
                      }
                      className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />

                    <button
                      type="button"
                      onClick={() => removeAvailabilitySlot(index)}
                      className="ml-auto text-red-500 hover:text-red-700"
                    >
                      <X size={18} />
                    </button>
                  </div>
                ))}
              </div>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white px-7 py-3.5 rounded-xl font-bold transition shadow-md"
            >
              {saving ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={18} />
                  {profileExists ? "Update Profile" : "Create Profile"}
                </>
              )}
            </button>

          </form>
        </div>

        {/* Link to verification page */}
        {profileExists && (
          <div className="mt-6 bg-teal-50 border border-teal-200 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-semibold text-teal-900">
                Need to submit verification documents?
              </p>
              <p className="text-sm text-teal-800 mt-1">
                Your profile must be approved before customers can book you.
              </p>
            </div>
            <Link
              to="/caregiver/verification"
              className="bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm"
            >
              Go to Verification
            </Link>
          </div>
        )}

      </div>
    </div>
  );
}

export default CaregiverProfile;