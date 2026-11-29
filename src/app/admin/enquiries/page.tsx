"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  RefreshCw,
  Download,
  Search,
  X,
  Inbox,
  Eye,
  MessageSquare,
  Trash2,
} from "lucide-react";
import {
  EnquiryItem,
  fetchAdminEnquiries,
  updateEnquiryStatusInDb,
  toggleEnquiryUnreadInDb,
  deleteEnquiryFromDb,
  exportEnquiriesToCSV,
} from "@/lib/ask-thasz/enquiry-api";

export default function AdminEnquiriesPage() {
  const [enquiries, setEnquiries] = useState<EnquiryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [serviceFilter, setServiceFilter] = useState("all");
  const [languageFilter, setLanguageFilter] = useState("all");
  const [sortOrder, setSortOrder] = useState("newest");
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    const data = await fetchAdminEnquiries();
    setEnquiries(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const stats = useMemo(() => {
    const total = enquiries.length;
    const newCount = enquiries.filter((e) => e.status === "new").length;
    const contactedCount = enquiries.filter(
      (e) => e.status === "contacted" || e.status === "in_discussion"
    ).length;
    const convertedCount = enquiries.filter(
      (e) => e.status === "converted" || e.status === "completed"
    ).length;
    const today = new Date().toISOString().slice(0, 10);
    const todayCount = enquiries.filter(
      (e) => e.createdAt && e.createdAt.slice(0, 10) === today
    ).length;
    const thisMonth = new Date().toISOString().slice(0, 7);
    const thisMonthCount = enquiries.filter(
      (e) => e.createdAt && e.createdAt.slice(0, 7) === thisMonth
    ).length;
    const conversionRate = total > 0 ? ((convertedCount / total) * 100).toFixed(1) : "0.0";

    return {
      total,
      newCount,
      contactedCount,
      convertedCount,
      todayCount,
      thisMonthCount,
      conversionRate,
    };
  }, [enquiries]);

  const filteredEnquiries = useMemo(() => {
    return enquiries
      .filter((e) => {
        if (search.trim()) {
          const q = search.toLowerCase().trim();
          const matchRef = e.referenceId.toLowerCase().includes(q);
          const matchName = e.contact.fullName.toLowerCase().includes(q);
          const matchPhone = e.contact.phone.includes(q);
          const matchEmail = e.contact.email.toLowerCase().includes(q);
          if (!matchRef && !matchName && !matchPhone && !matchEmail) return false;
        }

        if (statusFilter !== "all" && e.status !== statusFilter) return false;
        if (serviceFilter !== "all" && e.service !== serviceFilter) return false;
        if (languageFilter !== "all" && e.language !== languageFilter) return false;

        return true;
      })
      .sort((a, b) => {
        const timeA = new Date(a.createdAt).getTime();
        const timeB = new Date(b.createdAt).getTime();
        return sortOrder === "newest" ? timeB - timeA : timeA - timeB;
      });
  }, [enquiries, search, statusFilter, serviceFilter, languageFilter, sortOrder]);

  const handleStatusChange = async (id: string, newStatus: string) => {
    const success = await updateEnquiryStatusInDb(id, newStatus);
    if (success) {
      toast.success(`Status updated to "${newStatus}"`);
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, status: newStatus, unread: false } : e))
      );
    } else {
      toast.error("Failed to update status.");
    }
  };

  const handleToggleUnread = async (id: string, currentUnread: boolean) => {
    const nextUnread = !currentUnread;
    const success = await toggleEnquiryUnreadInDb(id, nextUnread);
    if (success) {
      setEnquiries((prev) =>
        prev.map((e) => (e.id === id ? { ...e, unread: nextUnread } : e))
      );
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTargetId) return;
    const success = await deleteEnquiryFromDb(deleteTargetId);
    if (success) {
      toast.success("Enquiry deleted successfully.");
      setEnquiries((prev) => prev.filter((e) => e.id !== deleteTargetId));
    } else {
      toast.error("Failed to delete enquiry.");
    }
    setDeleteTargetId(null);
  };

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "new":
        return "bg-blue-500/10 text-blue-400 border-blue-500/20";
      case "contacted":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "in_discussion":
        return "bg-purple-500/10 text-purple-400 border-purple-500/20";
      case "converted":
      case "completed":
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
      case "rejected":
        return "bg-red-500/10 text-red-400 border-red-500/20";
      case "spam":
        return "bg-zinc-800 text-zinc-500 border-zinc-700";
      default:
        return "bg-zinc-800 text-zinc-300 border-zinc-700";
    }
  };

  return (
    <div className="flex flex-col gap-8 font-sans pb-12">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-black font-mono uppercase tracking-tight text-white">
              AI Service <span className="text-[#ED0712]">Enquiries</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-mono font-bold bg-[#ED0712]/15 text-[#ED0712] border border-[#ED0712]/30">
              ASK THASZ LOG
            </span>
          </div>
          <p className="text-xs text-zinc-400 font-mono mt-1">
            Manage, respond to, and convert multilingual project leads generated by Ask Thasz.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={loadData}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-zinc-300 text-xs font-mono font-bold border border-zinc-800 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>REFRESH</span>
          </button>
          <button
            type="button"
            onClick={() => exportEnquiriesToCSV(filteredEnquiries)}
            disabled={filteredEnquiries.length === 0}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#ED0712] hover:bg-[#c8050e] text-white text-xs font-mono font-bold uppercase transition-all shadow-lg shadow-[#ED0712]/20 cursor-pointer disabled:opacity-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>EXPORT CSV</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 font-mono">
        <div className="bg-[#09090b] border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] text-zinc-500 uppercase">TOTAL ENQUIRIES</span>
          <span className="text-2xl font-black text-white">{stats.total}</span>
        </div>
        <div className="bg-[#09090b] border border-blue-500/30 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] text-blue-400 uppercase">NEW (UNREAD)</span>
          <span className="text-2xl font-black text-blue-400">{stats.newCount}</span>
        </div>
        <div className="bg-[#09090b] border border-amber-500/30 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] text-amber-400 uppercase">IN DISCUSSION</span>
          <span className="text-2xl font-black text-amber-400">{stats.contactedCount}</span>
        </div>
        <div className="bg-[#09090b] border border-emerald-500/30 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] text-emerald-400 uppercase">CONVERTED</span>
          <span className="text-2xl font-black text-emerald-400">{stats.convertedCount}</span>
        </div>
        <div className="bg-[#09090b] border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] text-zinc-400 uppercase">TODAY / MONTH</span>
          <span className="text-xl font-bold text-white">
            {stats.todayCount} <span className="text-zinc-500">/</span> {stats.thisMonthCount}
          </span>
        </div>
        <div className="bg-[#09090b] border border-zinc-800/80 rounded-2xl p-4 flex flex-col gap-1">
          <span className="text-[10px] text-zinc-400 uppercase">CONVERSION %</span>
          <span className="text-2xl font-black text-[#ED0712]">{stats.conversionRate}%</span>
        </div>
      </div>

      <div className="bg-[#09090b] border border-zinc-800 rounded-2xl p-4 flex flex-col lg:flex-row items-stretch lg:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Ref ID, Name, Phone or Email..."
            className="w-full bg-[#121214] border border-zinc-800 focus:border-[#ED0712] rounded-xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none font-sans"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white text-xs cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="bg-[#121214] border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-2.5 focus:outline-none font-mono cursor-pointer"
        >
          <option value="all">ALL STATUSES</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="in_discussion">In Discussion</option>
          <option value="converted">Converted</option>
          <option value="completed">Completed</option>
          <option value="rejected">Rejected</option>
          <option value="spam">Spam</option>
        </select>

        <select
          value={serviceFilter}
          onChange={(e) => setServiceFilter(e.target.value)}
          className="bg-[#121214] border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-2.5 focus:outline-none font-mono cursor-pointer"
        >
          <option value="all">ALL SERVICES</option>
          <option value="web_app_development">Web & App Development</option>
          <option value="graphic_design">Graphic Design</option>
          <option value="video_editing">Video Editing</option>
          <option value="social_media_marketing">Social Media Marketing</option>
          <option value="ai_automation">AI Tools & Automation</option>
          <option value="robotics_innovation">Robotics & Innovation</option>
          <option value="pc_custom_setup">PC Building & Setup</option>
          <option value="other">Other Service</option>
        </select>

        <select
          value={languageFilter}
          onChange={(e) => setLanguageFilter(e.target.value)}
          className="bg-[#121214] border border-zinc-800 text-xs text-zinc-300 rounded-xl px-3 py-2.5 focus:outline-none font-mono cursor-pointer"
        >
          <option value="all">ALL LANGUAGES</option>
          <option value="en">English (EN)</option>
          <option value="ta">Tamil (TA)</option>
          <option value="si">Sinhala (SI)</option>
        </select>

        {(search || statusFilter !== "all" || serviceFilter !== "all" || languageFilter !== "all") && (
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setStatusFilter("all");
              setServiceFilter("all");
              setLanguageFilter("all");
            }}
            className="text-xs font-mono text-[#ED0712] hover:underline px-2 cursor-pointer shrink-0"
          >
            Clear Filters
          </button>
        )}
      </div>

      <div className="bg-[#09090b] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
        {loading ? (
          <div className="p-12 text-center text-zinc-500 font-mono text-xs flex items-center justify-center gap-2">
            <span className="w-3 h-3 rounded-full bg-[#ED0712] animate-ping" />
            <span>LOADING ENQUIRIES...</span>
          </div>
        ) : filteredEnquiries.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center gap-3 text-zinc-500 font-mono">
            <Inbox className="w-8 h-8 text-zinc-600" />
            <p className="text-xs">No service enquiries found matching your criteria.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs font-sans border-collapse">
              <thead>
                <tr className="bg-[#121216] border-b border-zinc-800 text-zinc-400 font-mono text-[11px] uppercase">
                  <th className="py-3.5 px-4 font-bold">REF ID</th>
                  <th className="py-3.5 px-4 font-bold">CUSTOMER</th>
                  <th className="py-3.5 px-4 font-bold">SERVICE</th>
                  <th className="py-3.5 px-4 font-bold">LANG</th>
                  <th className="py-3.5 px-4 font-bold">PREFERRED</th>
                  <th className="py-3.5 px-4 font-bold">STATUS</th>
                  <th className="py-3.5 px-4 font-bold">DATE</th>
                  <th className="py-3.5 px-4 font-bold text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {filteredEnquiries.map((item) => (
                  <tr
                    key={item.id}
                    className={`hover:bg-zinc-900/60 transition-colors ${item.unread ? "bg-[#ED0712]/5" : ""
                      }`}
                  >
                    <td className="py-3.5 px-4 font-mono font-bold text-white whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {item.unread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#ED0712] animate-pulse"
                            title="Unread Enquiry"
                          />
                        )}
                        <Link
                          href={`/admin/enquiries/${item.id}`}
                          className="hover:text-[#ED0712] transition-colors"
                        >
                          {item.referenceId}
                        </Link>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-zinc-100">{item.contact.fullName}</div>
                      <div className="text-[11px] text-zinc-400 font-mono truncate max-w-[160px]">
                        {item.contact.phone}
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-zinc-300 font-medium">{item.serviceLabel}</td>

                    <td className="py-3.5 px-4 font-mono uppercase text-zinc-400">
                      {item.language}
                    </td>

                    <td className="py-3.5 px-4 font-mono uppercase text-zinc-400">
                      {item.contact.preferredContact}
                    </td>

                    <td className="py-3.5 px-4">
                      <select
                        value={item.status}
                        onChange={(e) => handleStatusChange(item.id, e.target.value)}
                        className={`text-[10px] font-mono font-bold uppercase border px-2.5 py-1 rounded-lg focus:outline-none cursor-pointer ${getStatusBadgeClass(
                          item.status
                        )}`}
                      >
                        <option value="new">NEW</option>
                        <option value="contacted">CONTACTED</option>
                        <option value="in_discussion">DISCUSSION</option>
                        <option value="converted">CONVERTED</option>
                        <option value="completed">COMPLETED</option>
                        <option value="rejected">REJECTED</option>
                        <option value="spam">SPAM</option>
                      </select>
                    </td>

                    <td className="py-3.5 px-4 font-mono text-zinc-400 text-[11px] whitespace-nowrap">
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>

                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          href={`/admin/enquiries/${item.id}`}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                          title="View Full Details"
                        >
                          <Eye className="w-4 h-4" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => handleToggleUnread(item.id, item.unread)}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                          title={item.unread ? "Mark as Read" : "Mark as Unread"}
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTargetId(item.id)}
                          className="p-1.5 rounded-lg bg-zinc-800 hover:bg-red-500/20 text-zinc-400 hover:text-red-400 transition-colors cursor-pointer"
                          title="Delete Enquiry"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {deleteTargetId && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0e0e12] border border-red-500/30 rounded-2xl p-6 max-w-sm w-full text-center flex flex-col items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-red-500/20 text-red-400 flex items-center justify-center">
              <Trash2 className="w-5 h-5" />
            </div>
            <h3 className="text-base font-bold text-white">Delete Enquiry?</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Are you sure you want to delete this enquiry? This action cannot be undone.
            </p>
            <div className="flex items-center gap-3 mt-2 w-full">
              <button
                type="button"
                onClick={() => setDeleteTargetId(null)}
                className="flex-1 py-2 rounded-xl bg-zinc-800 text-zinc-300 text-xs font-mono font-bold uppercase cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteConfirm}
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
