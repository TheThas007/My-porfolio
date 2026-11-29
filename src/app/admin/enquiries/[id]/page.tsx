"use client";

import { use, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { toast } from "sonner";
import {
  ChevronLeft,
  MessageCircle,
  Mail,
  ShieldCheck,
  User,
  Trash2,
  Sparkles,
  FileText,
} from "lucide-react";
import {
  EnquiryItem,
  fetchEnquiryById,
  updateEnquiryStatusInDb,
  addAdminNoteToDb,
  deleteEnquiryFromDb,
} from "@/lib/ask-thasz/enquiry-api";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function EnquiryDetailPage({ params }: PageProps) {
  const { id } = use(params);
  const router = useRouter();
  const [enquiry, setEnquiry] = useState<EnquiryItem | null>(null);
  const [loading, setLoading] = useState(true);
  const [noteText, setNoteText] = useState("");
  const [submittingNote, setSubmittingNote] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      setLoading(true);
      const data = await fetchEnquiryById(id);
      if (data) {
        setEnquiry(data);
        if (data.unread) {
          updateEnquiryStatusInDb(data.id, data.status);
        }
      }
      setLoading(false);
    };
    loadDetail();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[400px] flex items-center justify-center font-mono text-xs text-zinc-500">
        <span className="w-3 h-3 rounded-full bg-[#ED0712] animate-ping mr-3" />
        <span>LOADING ENQUIRY DETAILS...</span>
      </div>
    );
  }

  if (!enquiry) {
    return (
      <div className="p-8 text-center flex flex-col items-center gap-3 font-mono text-zinc-400">
        <p>Enquiry document not found.</p>
        <Link
          href="/admin/enquiries"
          className="px-4 py-2 bg-zinc-800 text-white rounded-xl text-xs uppercase"
        >
          Return to List
        </Link>
      </div>
    );
  }

  const handleStatusChange = async (newStatus: string) => {
    const success = await updateEnquiryStatusInDb(enquiry.id, newStatus);
    if (success) {
      toast.success(`Status changed to "${newStatus}"`);
      setEnquiry((prev) => (prev ? { ...prev, status: newStatus, unread: false } : null));
    }
  };

  const handleAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteText.trim()) return;
    setSubmittingNote(true);
    const note = await addAdminNoteToDb(enquiry.id, noteText);
    setSubmittingNote(false);
    if (note) {
      toast.success("Admin note added.");
      setEnquiry((prev) =>
        prev
          ? {
              ...prev,
              adminNotes: [...(prev.adminNotes || []), note],
            }
          : null
      );
      setNoteText("");
    }
  };

  const handleDelete = async () => {
    const success = await deleteEnquiryFromDb(enquiry.id);
    if (success) {
      toast.success("Enquiry deleted.");
      router.push("/admin/enquiries");
    } else {
      toast.error("Failed to delete.");
    }
  };

  const rawPhone =
    enquiry.contact.normalizedPhone || enquiry.contact.phone.replace(/[^\d+]/g, "");
  const cleanPhone = rawPhone.replace("+", "");
  const waMessage = encodeURIComponent(
    `Hi ${enquiry.contact.fullName}, this is Thasz. Thank you for your ${enquiry.serviceLabel} enquiry. Your reference ID is ${enquiry.referenceId}.`
  );
  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${waMessage}`;

  return (
    <div className="flex flex-col gap-6 font-sans pb-16">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/enquiries"
            className="p-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title="Back to list"
          >
            <ChevronLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-black font-mono uppercase text-white">
                {enquiry.referenceId}
              </h1>
              <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#ED0712]/15 text-[#ED0712] border border-[#ED0712]/30 font-bold uppercase">
                {enquiry.language.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-zinc-400 font-mono mt-0.5">
              Submitted on {new Date(enquiry.createdAt).toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={enquiry.status}
            onChange={(e) => handleStatusChange(e.target.value)}
            className="bg-[#121216] border border-zinc-700 text-xs font-mono font-bold uppercase text-white px-3 py-2 rounded-xl focus:outline-none cursor-pointer"
          >
            <option value="new">Status: New</option>
            <option value="contacted">Status: Contacted</option>
            <option value="in_discussion">Status: In Discussion</option>
            <option value="converted">Status: Converted</option>
            <option value="completed">Status: Completed</option>
            <option value="rejected">Status: Rejected</option>
            <option value="spam">Status: Spam</option>
          </select>

          <button
            type="button"
            onClick={() => setShowDeleteModal(true)}
            className="p-2 rounded-xl bg-zinc-900 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors border border-zinc-800 cursor-pointer"
            title="Delete Enquiry"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
            <h3 className="text-sm font-bold font-mono uppercase text-white flex items-center gap-2 border-b border-zinc-800 pb-3">
              <FileText className="w-4 h-4 text-[#ED0712]" />
              Project Requirement Answers ({enquiry.serviceLabel})
            </h3>
            <div className="flex flex-col gap-4 text-xs">
              {enquiry.formattedAnswers && enquiry.formattedAnswers.length > 0 ? (
                enquiry.formattedAnswers.map((ans: any, idx) => (
                  <div
                    key={idx}
                    className="bg-[#121216] border border-zinc-800/80 rounded-xl p-3.5 flex flex-col gap-1"
                  >
                    <span className="text-[11px] font-mono text-zinc-400">
                      {ans.question || ans.questionText}
                    </span>
                    <span className="text-sm font-semibold text-white">
                      {ans.answer || ans.answerText}
                    </span>
                  </div>
                ))
              ) : Object.keys(enquiry.answers || {}).length > 0 ? (
                Object.entries(enquiry.answers).map(([key, val], idx) => (
                  <div
                    key={idx}
                    className="bg-[#121216] border border-zinc-800/80 rounded-xl p-3.5 flex flex-col gap-1"
                  >
                    <span className="text-[11px] font-mono text-zinc-400 uppercase">{key}</span>
                    <span className="text-sm font-semibold text-white">
                      {Array.isArray(val) ? val.join(", ") : String(val)}
                    </span>
                  </div>
                ))
              ) : (
                <div className="text-zinc-500 font-mono">No answer details available.</div>
              )}
            </div>
          </div>

          {enquiry.message && (
            <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-6 flex flex-col gap-2">
              <h3 className="text-xs font-bold font-mono uppercase text-zinc-400">
                Additional Customer Notes
              </h3>
              <p className="text-xs text-zinc-200 bg-[#121216] p-3.5 rounded-xl border border-zinc-800 leading-relaxed font-sans">
                {enquiry.message}
              </p>
            </div>
          )}

          <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4">
            <h3 className="text-sm font-bold font-mono uppercase text-white flex items-center gap-2 border-b border-zinc-800 pb-3">
              <Sparkles className="w-4 h-4 text-amber-400" />
              Private Admin Notes
            </h3>
            <div className="flex flex-col gap-2.5">
              {enquiry.adminNotes && enquiry.adminNotes.length > 0 ? (
                enquiry.adminNotes.map((note) => (
                  <div
                    key={note.id}
                    className="bg-[#121216] border border-zinc-800 rounded-xl p-3 text-xs flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between text-[10px] font-mono text-zinc-500">
                      <span className="text-amber-400 font-bold">{note.author}</span>
                      <span>{new Date(note.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-zinc-200">{note.content}</p>
                  </div>
                ))
              ) : (
                <p className="text-xs font-mono text-zinc-500">No admin notes added yet.</p>
              )}
            </div>

            <form onSubmit={handleAddNote} className="flex gap-2 mt-2">
              <input
                type="text"
                value={noteText}
                onChange={(e) => setNoteText(e.target.value)}
                placeholder="Write a private admin note..."
                className="flex-1 bg-[#121216] border border-zinc-800 focus:border-[#ED0712] rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none"
              />
              <button
                type="submit"
                disabled={!noteText.trim() || submittingNote}
                className="px-4 py-2 rounded-xl bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-mono font-bold uppercase transition-all shadow-lg cursor-pointer disabled:opacity-50"
              >
                Add Note
              </button>
            </form>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4 font-sans">
            <h3 className="text-sm font-bold font-mono uppercase text-white flex items-center gap-2 border-b border-zinc-800 pb-3">
              <User className="w-4 h-4 text-[#ED0712]" />
              Customer Contact
            </h3>
            <div className="flex flex-col gap-3 text-xs">
              <div>
                <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                  Full Name
                </span>
                <span className="text-sm font-bold text-white">{enquiry.contact.fullName}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                  Phone / WhatsApp
                </span>
                <span className="text-xs font-mono text-white">{enquiry.contact.phone}</span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 block uppercase">Email</span>
                <span className="text-xs font-mono text-white truncate block">
                  {enquiry.contact.email}
                </span>
              </div>
              <div>
                <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                  Preferred Contact
                </span>
                <span className="text-xs font-mono font-bold text-[#ED0712] uppercase">
                  {enquiry.contact.preferredContact}
                </span>
              </div>
              {enquiry.contact.companyName && (
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                    Company
                  </span>
                  <span className="text-xs text-zinc-300">{enquiry.contact.companyName}</span>
                </div>
              )}
              {enquiry.contact.location && (
                <div>
                  <span className="text-[10px] font-mono text-zinc-500 block uppercase">
                    Location
                  </span>
                  <span className="text-xs text-zinc-300">{enquiry.contact.location}</span>
                </div>
              )}
            </div>

            <div className="pt-2 flex flex-col gap-2">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] text-white text-xs font-mono font-bold uppercase transition-all shadow-lg shadow-[#25D366]/20"
              >
                <MessageCircle className="w-4 h-4 fill-white" />
                <span>OPEN IN WHATSAPP</span>
              </a>
              <a
                href={`mailto:${enquiry.contact.email}?subject=Re: Your ${enquiry.serviceLabel} Enquiry (${enquiry.referenceId})`}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-mono font-bold uppercase transition-all border border-zinc-700"
              >
                <Mail className="w-4 h-4" />
                <span>SEND EMAIL</span>
              </a>
            </div>
          </div>

          <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-6 flex flex-col gap-3 font-mono text-xs text-zinc-400">
            <h3 className="text-xs font-bold uppercase text-white flex items-center gap-2 border-b border-zinc-800 pb-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Consent Record
            </h3>
            <p className="text-[11px] leading-relaxed">
              Visitor accepted privacy consent on{" "}
              {new Date(enquiry.consent.acceptedAt).toLocaleString()}.
            </p>
            <div className="pt-2 border-t border-zinc-800 flex flex-col gap-1 text-[10px]">
              <div>Source Page: {enquiry.source?.page || "Home"}</div>
              <div>Source Path: {enquiry.source?.path || "/"}</div>
            </div>
          </div>
        </div>
      </div>

      {showDeleteModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e0e12] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full text-center flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Delete Enquiry?</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Are you sure you want to delete this enquiry record?
            </p>
            <div className="flex items-center gap-3 mt-2 w-full">
              <button
                type="button"
                onClick={() => setShowDeleteModal(false)}
                className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-mono font-bold uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDelete}
                className="flex-1 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-mono font-bold uppercase shadow-lg shadow-red-600/25 cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
