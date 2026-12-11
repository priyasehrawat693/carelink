import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  Upload,
  CheckCircle,
  XCircle,
  Clock,
  AlertCircle,
} from "lucide-react";

import {
  submitVerificationDocument,
  getMyVerificationDocuments,
} from "../../services/verification.service";

// Must match backend enum exactly
const DOCUMENT_TYPES = [
  { value: "identity_proof", label: "Identity Proof" },
  { value: "address_proof", label: "Address Proof" },
  { value: "qualification_certificate", label: "Qualification Certificate" },
  { value: "first_aid_certificate", label: "First Aid Certificate" },
  { value: "experience_certificate", label: "Experience Certificate" },
  { value: "other", label: "Other" },
];

function Verification() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Form state
  const [documentType, setDocumentType] = useState("identity_proof");
  const [documentUrl, setDocumentUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadDocuments() {
    try {
      setLoading(true);
      setError("");
      const data = await getMyVerificationDocuments();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load your documents."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!documentUrl.trim()) {
      setError("Please provide a document URL.");
      return;
    }

    try {
      setSubmitting(true);

      await submitVerificationDocument({
        documentType,
        documentUrl: documentUrl.trim(),
      });

      setSuccess("Document submitted. It will be reviewed by an admin.");
      setDocumentUrl("");
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to submit document. Please try again."
      );
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading verification status...</p>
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

          <h1 className="text-2xl font-bold text-slate-900">
            Verification Documents
          </h1>
          <p className="text-slate-500 mt-2 text-sm">
            Upload the required documents. An admin will review them before
            your profile becomes visible to customers.
          </p>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm mt-5 flex items-start gap-2">
              <AlertCircle size={18} className="shrink-0 mt-0.5" />
              {error}
            </div>
          )}

          {success && (
            <div className="bg-green-50 border border-green-200 text-green-700 p-3 rounded-xl text-sm mt-5 flex items-start gap-2">
              <CheckCircle size={18} className="shrink-0 mt-0.5" />
              {success}
            </div>
          )}

          {/* Submit form */}
          <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Document Type
              </label>
              <select
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              >
                {DOCUMENT_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-2">
                Document URL
              </label>
              <input
                type="url"
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                placeholder="https://example.com/my-id.pdf"
                required
                className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100"
              />
              <p className="text-xs text-slate-500 mt-2">
                For now, paste a link to your uploaded document (e.g. from
                Google Drive, Dropbox or Imgur). Direct file upload will come
                in a later update.
              </p>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white px-7 py-3 rounded-xl font-bold transition shadow-md"
            >
              {submitting ? (
                <>
                  <Loader2 size={18} className="animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <Upload size={18} />
                  Submit Document
                </>
              )}
            </button>
          </form>
        </div>

        {/* Existing documents list */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm mt-6">
          <h2 className="text-xl font-bold text-slate-800 mb-4">
            Your Submitted Documents
          </h2>

          {documents.length === 0 ? (
            <p className="text-sm text-slate-500 italic">
              You haven't submitted any documents yet.
            </p>
          ) : (
            <div className="space-y-3">
              {documents.map((doc) => (
                <div
                  key={doc._id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-4 rounded-xl"
                >
                  <div>
                    <p className="font-semibold text-slate-800 capitalize">
                      {doc.documentType.replace(/_/g, " ")}
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Submitted{" "}
                      {new Date(doc.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <StatusBadge status={doc.status} />
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

function StatusBadge({ status }) {
  if (status === "approved") {
    return (
      <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 text-xs font-bold px-3 py-1.5 rounded-full">
        <CheckCircle size={13} />
        Approved
      </span>
    );
  }

  if (status === "rejected") {
    return (
      <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-bold px-3 py-1.5 rounded-full">
        <XCircle size={13} />
        Rejected
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-700 text-xs font-bold px-3 py-1.5 rounded-full">
      <Clock size={13} />
      Pending
    </span>
  );
}

export default Verification;