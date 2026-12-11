import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Plus,
  Edit2,
  Trash2,
  X,
  AlertCircle,
  CheckCircle,
  UserRound,
} from "lucide-react";

import {
  getCareRecipients,
  addCareRecipient,
  updateCareRecipient,
  deleteCareRecipient,
} from "../../services/careRecipient.service";

// Must match backend enum exactly
const RELATIONSHIP_OPTIONS = [
  { value: "self", label: "Self" },
  { value: "child", label: "Child" },
  { value: "parent", label: "Parent" },
  { value: "grandparent", label: "Grandparent" },
  { value: "spouse", label: "Spouse" },
  { value: "sibling", label: "Sibling" },
  { value: "other", label: "Other" },
];

const CARE_CATEGORY_OPTIONS = [
  { value: "child_care", label: "Child Care" },
  { value: "elder_care", label: "Elder Care" },
  { value: "postnatal_care", label: "Postnatal Care" },
  { value: "accident_recovery", label: "Accident Recovery" },
  { value: "post_surgery_care", label: "Post-Surgery Care" },
  { value: "disability_support", label: "Disability Support" },
  { value: "special_needs", label: "Special Needs" },
  { value: "other", label: "Other" },
];

const GENDER_OPTIONS = [
  { value: "male", label: "Male" },
  { value: "female", label: "Female" },
  { value: "other", label: "Other" },
  { value: "prefer_not_to_say", label: "Prefer not to say" },
];

const MOBILITY_OPTIONS = [
  { value: "independent", label: "Independent" },
  { value: "assisted", label: "Assisted" },
  { value: "wheelchair", label: "Wheelchair" },
  { value: "bedridden", label: "Bedridden" },
  { value: "not_applicable", label: "Not applicable" },
];

const EMPTY_FORM = {
  name: "",
  relationshipWithCustomer: "child",
  careCategory: "child_care",
  dateOfBirth: "",
  gender: "",
  careRequirements: "",
  allergies: "",
  mobilityLevel: "not_applicable",
  emergencyContactName: "",
  emergencyContactPhone: "",
  emergencyContactRelationship: "",
};

function CareRecipients() {
  const [recipients, setRecipients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  async function loadRecipients() {
    try {
      setLoading(true);
      setError("");
      const data = await getCareRecipients();
      setRecipients(data.recipients || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your care recipients."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadRecipients();
  }, []);

  function openAddForm() {
    setFormData(EMPTY_FORM);
    setEditingId(null);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function openEditForm(recipient) {
    setFormData({
      name: recipient.name || "",
      relationshipWithCustomer:
        recipient.relationshipWithCustomer || "child",
      careCategory: recipient.careCategory || "child_care",
      dateOfBirth: recipient.dateOfBirth
        ? recipient.dateOfBirth.slice(0, 10)
        : "",
      gender: recipient.gender || "",
      careRequirements: recipient.careRequirements || "",
      allergies: recipient.allergies || "",
      mobilityLevel: recipient.mobilityLevel || "not_applicable",
      emergencyContactName:
        recipient.emergencyContact?.name || "",
      emergencyContactPhone:
        recipient.emergencyContact?.phone || "",
      emergencyContactRelationship:
        recipient.emergencyContact?.relationship || "",
    });
    setEditingId(recipient._id);
    setShowForm(true);
    setError("");
    setSuccess("");
  }

  function closeForm() {
    setShowForm(false);
    setEditingId(null);
    setFormData(EMPTY_FORM);
    setError("");
  }

  function handleChange(e) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.name.trim()) {
      setError("Recipient name is required.");
      return;
    }

    // Build payload — strip empty optional fields
    const payload = {
      name: formData.name.trim(),
      relationshipWithCustomer: formData.relationshipWithCustomer,
      careCategory: formData.careCategory,
      mobilityLevel: formData.mobilityLevel,
    };

    if (formData.dateOfBirth) payload.dateOfBirth = formData.dateOfBirth;
    if (formData.gender) payload.gender = formData.gender;
    if (formData.careRequirements.trim())
      payload.careRequirements = formData.careRequirements.trim();
    if (formData.allergies.trim())
      payload.allergies = formData.allergies.trim();

    // Emergency contact only if at least name or phone provided
    if (
      formData.emergencyContactName.trim() ||
      formData.emergencyContactPhone.trim() ||
      formData.emergencyContactRelationship.trim()
    ) {
      payload.emergencyContact = {
        name: formData.emergencyContactName.trim(),
        phone: formData.emergencyContactPhone.trim(),
        relationship: formData.emergencyContactRelationship.trim(),
      };
    }

    try {
      setSaving(true);

      if (editingId) {
        await updateCareRecipient(editingId, payload);
        setSuccess("Care recipient updated.");
      } else {
        await addCareRecipient(payload);
        setSuccess("Care recipient added.");
      }

      closeForm();
      await loadRecipients();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to save care recipient. Please try again."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm("Remove this care recipient?")) return;

    try {
      setDeletingId(id);
      await deleteCareRecipient(id);
      setSuccess("Care recipient removed.");
      await loadRecipients();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to remove care recipient."
      );
    } finally {
      setDeletingId(null);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading care recipients...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-4xl mx-auto">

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
              Care Recipients
            </h1>
            <p className="text-slate-500 mt-2 text-sm max-w-lg">
              Add the people who need care. You'll choose one of them when
              booking a caregiver.
            </p>
          </div>

          {!showForm && (
            <button
              onClick={openAddForm}
              className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-semibold"
            >
              <Plus size={16} />
              Add Recipient
            </button>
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

        {/* FORM */}
        {showForm && (
          <div className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm mb-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-800">
                {editingId ? "Edit Recipient" : "New Recipient"}
              </h2>
              <button
                onClick={closeForm}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    required
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Relationship *
                  </label>
                  <select
                    name="relationshipWithCustomer"
                    value={formData.relationshipWithCustomer}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  >
                    {RELATIONSHIP_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Care Category *
                  </label>
                  <select
                    name="careCategory"
                    value={formData.careCategory}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  >
                    {CARE_CATEGORY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Date of Birth
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleChange}
                    max={new Date().toISOString().slice(0, 10)}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Gender
                  </label>
                  <select
                    name="gender"
                    value={formData.gender}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="">Prefer not to specify</option>
                    {GENDER_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Mobility Level
                  </label>
                  <select
                    name="mobilityLevel"
                    value={formData.mobilityLevel}
                    onChange={handleChange}
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  >
                    {MOBILITY_OPTIONS.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Care Requirements
                </label>
                <textarea
                  name="careRequirements"
                  value={formData.careRequirements}
                  onChange={handleChange}
                  rows={3}
                  placeholder="Any specific needs the caregiver should know about..."
                  className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Allergies
                </label>
                <input
                  type="text"
                  name="allergies"
                  value={formData.allergies}
                  onChange={handleChange}
                  placeholder="e.g. Peanuts, penicillin"
                  className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                />
              </div>

              {/* Emergency contact */}
              <div>
                <p className="block text-sm font-semibold text-slate-700 mb-2">
                  Emergency Contact (optional)
                </p>
                <div className="grid sm:grid-cols-3 gap-3">
                  <input
                    type="text"
                    name="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={handleChange}
                    placeholder="Name"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  />
                  <input
                    type="tel"
                    name="emergencyContactPhone"
                    value={formData.emergencyContactPhone}
                    onChange={handleChange}
                    placeholder="Phone"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  />
                  <input
                    type="text"
                    name="emergencyContactRelationship"
                    value={formData.emergencyContactRelationship}
                    onChange={handleChange}
                    placeholder="Relationship"
                    className="w-full px-4 py-2.5 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white px-6 py-2.5 rounded-xl font-semibold"
                >
                  {saving ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Saving...
                    </>
                  ) : editingId ? (
                    "Update Recipient"
                  ) : (
                    "Add Recipient"
                  )}
                </button>

                <button
                  type="button"
                  onClick={closeForm}
                  className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
              </div>

            </form>
          </div>
        )}

        {/* LIST */}
        {recipients.length === 0 && !showForm && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="bg-teal-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <UserRound size={28} className="text-teal-700" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              No care recipients yet
            </h3>
            <p className="text-slate-500 mt-2 max-w-sm mx-auto text-sm">
              Add the person you need care for — a child, parent, or anyone
              else. You'll select them when booking a caregiver.
            </p>
            <button
              onClick={openAddForm}
              className="mt-5 inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 text-white px-5 py-2.5 rounded-xl font-semibold text-sm"
            >
              <Plus size={16} />
              Add Your First Recipient
            </button>
          </div>
        )}

        {recipients.length > 0 && (
          <div className="space-y-3">
            {recipients.map((recipient) => (
              <div
                key={recipient._id}
                className="bg-white rounded-2xl p-5 border border-slate-100 shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h3 className="text-lg font-bold text-slate-800">
                      {recipient.name}
                    </h3>
                    <p className="text-sm text-slate-500 mt-1 capitalize">
                      {recipient.relationshipWithCustomer} ·{" "}
                      {recipient.careCategory.replace(/_/g, " ")}
                    </p>

                    {recipient.careRequirements && (
                      <p className="text-sm text-slate-600 mt-2 max-w-xl">
                        {recipient.careRequirements}
                      </p>
                    )}

                    <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-500">
                      {recipient.dateOfBirth && (
                        <span>
                          DOB:{" "}
                          {new Date(
                            recipient.dateOfBirth
                          ).toLocaleDateString()}
                        </span>
                      )}
                      {recipient.allergies && (
                        <span>Allergies: {recipient.allergies}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => openEditForm(recipient)}
                      className="p-2 text-slate-500 hover:text-teal-700 hover:bg-teal-50 rounded-lg transition"
                      aria-label="Edit"
                    >
                      <Edit2 size={17} />
                    </button>
                    <button
                      onClick={() => handleDelete(recipient._id)}
                      disabled={deletingId === recipient._id}
                      className="p-2 text-slate-500 hover:text-red-600 hover:bg-red-50 rounded-lg transition disabled:opacity-50"
                      aria-label="Delete"
                    >
                      {deletingId === recipient._id ? (
                        <Loader2 size={17} className="animate-spin" />
                      ) : (
                        <Trash2 size={17} />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}

export default CareRecipients;