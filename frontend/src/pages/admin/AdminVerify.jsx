import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Loader2,
  ArrowLeft,
  ShieldCheck,
  CheckCircle,
  XCircle,
  AlertCircle,
  RefreshCw,
  UserRound,
  FileText,
  X,
} from "lucide-react";

import {
  getPendingDocuments,
  approveDocument,
  rejectDocument,
  approveCaregiver,
  rejectCaregiver,
} from "../../services/admin.service";

const DOCUMENT_LABELS = {
  identity_proof: "Identity Proof",
  address_proof: "Address Proof",
  qualification_certificate: "Qualification Certificate",
  first_aid_certificate: "First Aid Certificate",
  experience_certificate: "Experience Certificate",
  other: "Other",
};

function AdminVerify() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Per-action loading ID
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Approve caregiver confirmation state
  const [approveCaregiverId, setApproveCaregiverId] = useState(null);

  // Reject modals
  const [rejectDocModal, setRejectDocModal] = useState({
    open: false,
    documentId: null,
    reason: "",
  });

  const [rejectCaregiverModal, setRejectCaregiverModal] = useState({
    open: false,
    caregiverId: null,
    reason: "",
  });

  async function loadDocuments() {
    try {
      setLoading(true);
      setError("");
      const data = await getPendingDocuments();
      setDocuments(data.documents || []);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load pending documents."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDocuments();
  }, []);

  function clearMessages() {
    setError("");
    setSuccess("");
  }

  // Approve a document
  async function handleApproveDocument(id) {
    clearMessages();
    try {
      setActionLoadingId(id);
      await approveDocument(id);
      setSuccess("Document approved.");
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to approve document."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Open reject document modal
  function openRejectDocModal(documentId) {
    setRejectDocModal({ open: true, documentId, reason: "" });
  }

  function closeRejectDocModal() {
    setRejectDocModal({ open: false, documentId: null, reason: "" });
  }

  // Confirm reject document
  async function handleRejectDocument() {
    const { documentId, reason } = rejectDocModal;
    if (!documentId) return;

    if (!reason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    clearMessages();
    try {
      setActionLoadingId(documentId);
      await rejectDocument(documentId, reason.trim());
      setSuccess("Document rejected.");
      closeRejectDocModal();
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject document."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Approve caregiver
  async function handleApproveCaregiver(caregiverId) {
    clearMessages();
    try {
      setActionLoadingId(caregiverId);
      await approveCaregiver(caregiverId);
      setSuccess("Caregiver approved successfully.");
      setApproveCaregiverId(null);
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to approve caregiver."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Reject caregiver modal
  function openRejectCaregiverModal(caregiverId) {
    setRejectCaregiverModal({
      open: true,
      caregiverId,
      reason: "",
    });
  }

  function closeRejectCaregiverModal() {
    setRejectCaregiverModal({
      open: false,
      caregiverId: null,
      reason: "",
    });
  }

  async function handleRejectCaregiver() {
    const { caregiverId, reason } = rejectCaregiverModal;
    if (!caregiverId) return;

    if (!reason.trim()) {
      setError("Please enter a rejection reason.");
      return;
    }

    clearMessages();
    try {
      setActionLoadingId(caregiverId);
      await rejectCaregiver(caregiverId, reason.trim());
      setSuccess("Caregiver rejected.");
      closeRejectCaregiverModal();
      await loadDocuments();
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to reject caregiver."
      );
    } finally {
      setActionLoadingId(null);
    }
  }

  // Group documents by caregiver
  const documentsByCaregiver = documents.reduce((acc, doc) => {
    const id =
      typeof doc.caregiverId === "object"
        ? doc.caregiverId._id
        : doc.caregiverId;

    if (!acc[id]) {
      acc[id] = {
        caregiver: typeof doc.caregiverId === "object" ? doc.caregiverId : null,
        documents: [],
      };
    }

    acc[id].documents.push(doc);
    return acc;
  }, {});

  const caregiverGroups = Object.entries(documentsByCaregiver);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center text-slate-500">
        <Loader2 size={40} className="animate-spin text-teal-700" />
        <p className="mt-4 font-medium">Loading pending documents...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6 lg:p-10">
      <div className="max-w-5xl mx-auto">

        <Link
          to="/admin/dashboard"
          className="inline-flex items-center gap-2 text-teal-700 font-semibold text-sm hover:text-teal-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Dashboard
        </Link>

        <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Caregiver Verification
            </h1>
            <p className="text-slate-500 mt-2 text-sm max-w-lg">
              Review submitted documents. Approve individual documents first,
              then approve the caregiver's profile.
            </p>
          </div>

          <button
            onClick={loadDocuments}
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

        {/* Empty state */}
        {caregiverGroups.length === 0 && (
          <div className="bg-white rounded-2xl p-12 text-center border border-slate-100">
            <div className="bg-green-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShieldCheck size={28} className="text-green-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-800">
              All caught up!
            </h3>
            <p className="text-slate-500 mt-2 text-sm max-w-sm mx-auto">
              No pending verification documents to review right now.
            </p>
          </div>
        )}

        {/* Groups per caregiver */}
        <div className="space-y-6">
          {caregiverGroups.map(([caregiverId, group]) => {
            const caregiverName = group.caregiver?.name || "Unknown Caregiver";
            const caregiverEmail = group.caregiver?.email || "";
            const caregiverPhone = group.caregiver?.phone || "";
            const actionLoading = actionLoadingId === caregiverId;
            const allDocsApproved = group.documents.every(
              (doc) => doc.status === "approved"
            );
            const anyDocPending = group.documents.some(
              (doc) => doc.status === "pending"
            );

            return (
              <div
                key={caregiverId}
                className="bg-white rounded-2xl p-6 border border-slate-100 shadow-sm"
              >
                {/* Caregiver header */}
                <div className="flex flex-wrap items-start justify-between gap-3 mb-4 pb-4 border-b border-slate-100">
                  <div className="flex items-start gap-3">
                    <div className="bg-teal-50 w-12 h-12 rounded-xl flex items-center justify-center">
                      <UserRound size={22} className="text-teal-700" />
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-slate-800">
                        {caregiverName}
                      </h2>
                      <p className="text-sm text-slate-500 mt-0.5">
                        {caregiverEmail}
                        {caregiverPhone && ` · ${caregiverPhone}`}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Documents */}
                <div className="space-y-2 mb-4">
                  {group.documents.map((doc) => {
                    const docLoading = actionLoadingId === doc._id;
                    const isPending = doc.status === "pending";

                    return (
                      <div
                        key={doc._id}
                        className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl"
                      >
                        <div className="flex items-center gap-2">
                          <FileText size={16} className="text-slate-500" />
                          <span className="text-sm font-semibold text-slate-700">
                            {DOCUMENT_LABELS[doc.documentType] ||
                              doc.documentType}
                          </span>
                          <span
                            className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                              doc.status === "approved"
                                ? "bg-green-100 text-green-700"
                                : doc.status === "rejected"
                                ? "bg-red-100 text-red-700"
                                : "bg-yellow-100 text-yellow-700"
                            }`}
                          >
                            {doc.status}
                          </span>
                        </div>

                        {isPending && (
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleApproveDocument(doc._id)}
                              disabled={docLoading}
                              className="inline-flex items-center gap-1.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-60 text-white px-3 py-1.5 rounded-lg font-semibold text-xs"
                            >
                              {docLoading ? (
                                <Loader2 size={12} className="animate-spin" />
                              ) : (
                                <CheckCircle size={12} />
                              )}
                              Approve
                            </button>

                            <button
                              onClick={() => openRejectDocModal(doc._id)}
                              disabled={docLoading}
                              className="inline-flex items-center gap-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 px-3 py-1.5 rounded-lg font-semibold text-xs"
                            >
                              <XCircle size={12} />
                              Reject
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Caregiver approval actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                  <p className="text-xs text-slate-500">
                    {allDocsApproved
                      ? "All documents approved. Ready to approve caregiver."
                      : anyDocPending
                      ? "Approve all documents first to approve the caregiver."
                      : "Some documents are rejected. Caregiver must resubmit."}
                  </p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => handleApproveCaregiver(caregiverId)}
                      disabled={actionLoading || !allDocsApproved}
                      className="inline-flex items-center gap-1.5 bg-teal-700 hover:bg-teal-800 disabled:opacity-40 disabled:cursor-not-allowed text-white px-4 py-2 rounded-lg font-semibold text-sm"
                    >
                      {actionLoading ? (
                        <Loader2 size={15} className="animate-spin" />
                      ) : (
                        <CheckCircle size={15} />
                      )}
                      Approve Caregiver
                    </button>

                    <button
                      onClick={() => openRejectCaregiverModal(caregiverId)}
                      disabled={actionLoading}
                      className="inline-flex items-center gap-1.5 bg-white border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-60 px-4 py-2 rounded-lg font-semibold text-sm"
                    >
                      <XCircle size={15} />
                      Reject Caregiver
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* Reject Document Modal */}
      {rejectDocModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Reject document?
              </h3>
              <button
                onClick={closeRejectDocModal}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-3">
              Please provide a reason. The caregiver will be notified and can
              resubmit.
            </p>

            <textarea
              value={rejectDocModal.reason}
              onChange={(e) =>
                setRejectDocModal((prev) => ({
                  ...prev,
                  reason: e.target.value,
                }))
              }
              rows={3}
              placeholder="Reason for rejection"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={closeRejectDocModal}
                className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectDocument}
                disabled={
                  actionLoadingId === rejectDocModal.documentId ||
                  !rejectDocModal.reason.trim()
                }
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold"
              >
                {actionLoadingId === rejectDocModal.documentId ? (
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

      {/* Reject Caregiver Modal */}
      {rejectCaregiverModal.open && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl p-6 max-w-md w-full shadow-xl">
            <div className="flex items-start justify-between mb-4">
              <h3 className="text-lg font-bold text-slate-800">
                Reject caregiver?
              </h3>
              <button
                onClick={closeRejectCaregiverModal}
                className="text-slate-400 hover:text-slate-700"
              >
                <X size={20} />
              </button>
            </div>

            <p className="text-sm text-slate-600 mb-3">
              Please provide a reason. The caregiver will be notified.
            </p>

            <textarea
              value={rejectCaregiverModal.reason}
              onChange={(e) =>
                setRejectCaregiverModal((prev) => ({
                  ...prev,
                  reason: e.target.value,
                }))
              }
              rows={3}
              placeholder="Reason for rejection"
              className="w-full px-4 py-3 border border-slate-300 rounded-xl outline-none focus:border-teal-700 focus:ring-2 focus:ring-teal-100 resize-none"
            />

            <div className="flex justify-end gap-3 mt-5">
              <button
                onClick={closeRejectCaregiverModal}
                className="px-5 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
              >
                Cancel
              </button>
              <button
                onClick={handleRejectCaregiver}
                disabled={
                  actionLoadingId === rejectCaregiverModal.caregiverId ||
                  !rejectCaregiverModal.reason.trim()
                }
                className="inline-flex items-center gap-2 bg-red-600 hover:bg-red-700 disabled:opacity-60 text-white px-5 py-2.5 rounded-xl font-semibold"
              >
                {actionLoadingId === rejectCaregiverModal.caregiverId ? (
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

export default AdminVerify;