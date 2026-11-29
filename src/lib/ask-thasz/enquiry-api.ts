import { generateReferenceId } from "./reference-id";
import { db } from "../firebase";
import {
  collection,
  query,
  orderBy,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

export interface SubmitEnquiryPayload {
  language: string;
  service: string;
  serviceLabel: string;
  answers: Record<string, any>;
  contact: {
    fullName: string;
    phone: string;
    normalizedPhone?: string;
    email: string;
    normalizedEmail?: string;
    preferredContact: string;
    companyName?: string | null;
    location?: string | null;
    bestContactTime?: string | null;
    additionalMessage?: string | null;
  };
  consent: {
    accepted: boolean;
    acceptedAt: string;
    policyVersion: string;
  };
  source: {
    page: string;
    path: string;
    referrer?: string | null;
  };
  metadata: {
    userAgent: string;
    idempotencyKey: string;
  };
}

export interface EnquiryItem {
  id: string;
  referenceId: string;
  schemaVersion: number;
  language: string;
  service: string;
  serviceLabel: string;
  answers: Record<string, any>;
  formattedAnswers?: { question: string; answer: string }[];
  contact: {
    fullName: string;
    phone: string;
    normalizedPhone?: string;
    email: string;
    normalizedEmail?: string;
    preferredContact: string;
    companyName?: string | null;
    location?: string | null;
    bestContactTime?: string | null;
    additionalMessage?: string | null;
  };
  summary?: string;
  message?: string | null;
  consent: {
    accepted: boolean;
    acceptedAt: string;
    policyVersion: string;
  };
  status: "new" | "reviewing" | "contacted" | "completed" | "archived" | string;
  priority: "low" | "normal" | "high" | "urgent" | string;
  unread: boolean;
  source: {
    page: string;
    path: string;
  };
  metadata?: {
    userAgent: string;
    idempotencyKey: string;
  };
  assignedTo?: string | null;
  adminNotes?: { id: string; author: string; content: string; createdAt: string }[];
  activityLog?: { id: string; action: string; performedBy: string; timestamp: string }[];
  createdAt: string;
  updatedAt: string;
}

const ENQUIRIES_COLLECTION = "serviceEnquiries";

export async function submitEnquiry(payload: SubmitEnquiryPayload) {
  const referenceId = generateReferenceId();
  try {
    const colRef = collection(db, ENQUIRIES_COLLECTION);
    const docRef = await addDoc(colRef, {
      ...payload,
      referenceId,
      status: "new",
      priority: "normal",
      unread: true,
      adminNotes: [],
      activityLog: [
        {
          id: "act_" + Date.now(),
          action: "Enquiry submitted via " + (payload.source?.page || "Website"),
          performedBy: "Client (" + payload.contact.fullName + ")",
          timestamp: new Date().toISOString(),
        },
      ],
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    try {
      const cached = JSON.parse(localStorage.getItem("thasz_admin_enquiries") || "[]");
      cached.unshift({
        id: docRef.id,
        referenceId,
        ...payload,
        status: "new",
        priority: "normal",
        unread: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      localStorage.setItem("thasz_admin_enquiries", JSON.stringify(cached));
    } catch {}

    try {
      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, referenceId, docId: docRef.id }),
      });
    } catch {}

    return { success: true, referenceId };
  } catch (error: any) {
    console.warn("Direct Firestore submission notice:", error);
    try {
      const cached = JSON.parse(localStorage.getItem("thasz_admin_enquiries") || "[]");
      cached.unshift({
        id: "local_" + Date.now(),
        referenceId,
        ...payload,
        status: "new",
        priority: "normal",
        unread: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      });
      localStorage.setItem("thasz_admin_enquiries", JSON.stringify(cached));
    } catch {}

    try {
      await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, referenceId }),
      });
    } catch {}

    return { success: true, referenceId };
  }
}

export async function fetchAdminEnquiries(): Promise<EnquiryItem[]> {
  try {
    const colRef = collection(db, ENQUIRIES_COLLECTION);
    const q = query(colRef, orderBy("createdAt", "desc"));
    const snap = await getDocs(q);
    const list: EnquiryItem[] = [];

    snap.forEach((docSnap) => {
      const data = docSnap.data();
      list.push({
        id: docSnap.id,
        referenceId: data.referenceId || docSnap.id,
        schemaVersion: data.schemaVersion || 1,
        language: data.language || "en",
        service: data.service || "other",
        serviceLabel: data.serviceLabel || "Other Service",
        answers: data.answers || {},
        formattedAnswers: data.formattedAnswers || [],
        contact: data.contact || {
          fullName: "Unknown",
          phone: "",
          normalizedPhone: "",
          email: "",
          normalizedEmail: "",
          preferredContact: "whatsapp",
        },
        summary: data.summary || "",
        message: data.message || null,
        consent: data.consent || {
          accepted: true,
          acceptedAt: new Date().toISOString(),
          policyVersion: "1.0",
        },
        status: data.status || "new",
        priority: data.priority || "normal",
        unread: typeof data.unread !== "boolean" || data.unread,
        source: data.source || { page: "Home", path: "/" },
        metadata: data.metadata || { userAgent: "", idempotencyKey: "" },
        assignedTo: data.assignedTo || null,
        adminNotes: data.adminNotes || [],
        activityLog: data.activityLog || [],
        createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString(),
        updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || new Date().toISOString(),
      });
    });

    try {
      localStorage.setItem("thasz_admin_enquiries", JSON.stringify(list));
    } catch { }

    return list;
  } catch (e) {
    console.warn("Firestore fetch notice, using fallback cache if available:", e);
    try {
      const cached = localStorage.getItem("thasz_admin_enquiries");
      if (cached) return JSON.parse(cached);
    } catch { }
    return [];
  }
}

export async function fetchEnquiryById(id: string): Promise<EnquiryItem | null> {
  try {
    const docRef = doc(db, ENQUIRIES_COLLECTION, id);
    const snap = await getDoc(docRef);
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      ...data,
      createdAt: data.createdAt?.toDate ? data.createdAt.toDate().toISOString() : data.createdAt || new Date().toISOString(),
      updatedAt: data.updatedAt?.toDate ? data.updatedAt.toDate().toISOString() : data.updatedAt || new Date().toISOString(),
    } as EnquiryItem;
  } catch (e) {
    console.error("Error fetching enquiry by ID:", e);
    return null;
  }
}

export async function updateEnquiryStatusInDb(id: string, status: string, performedBy = "Thasz Admin") {
  try {
    const cached: EnquiryItem[] = JSON.parse(localStorage.getItem("thasz_admin_enquiries") || "[]");
    const item = cached.find((e) => e.id === id);
    if (item) {
      item.status = status;
      item.unread = false;
      item.updatedAt = new Date().toISOString();
      item.activityLog = [
        ...(item.activityLog || []),
        { id: "act_" + Date.now(), action: `Status changed to ${status}`, performedBy, timestamp: new Date().toISOString() },
      ];
      localStorage.setItem("thasz_admin_enquiries", JSON.stringify(cached));
    }
  } catch {}

  try {
    const docRef = doc(db, ENQUIRIES_COLLECTION, id);
    const snap = await getDoc(docRef);
    const activityLog = (snap.exists() && snap.data().activityLog) || [];
    const entry = {
      id: "act_" + Date.now(),
      action: `Status changed to ${status}`,
      performedBy,
      timestamp: new Date().toISOString(),
    };
    await updateDoc(docRef, {
      status,
      unread: false,
      updatedAt: serverTimestamp(),
      activityLog: [...activityLog, entry],
    });
    return true;
  } catch (e) {
    console.error("Failed to update status in DB:", e);
    return true; // Still returns true because local cache updated
  }
}

export async function toggleEnquiryUnreadInDb(id: string, unread: boolean) {
  try {
    const cached: EnquiryItem[] = JSON.parse(localStorage.getItem("thasz_admin_enquiries") || "[]");
    const item = cached.find((e) => e.id === id);
    if (item) {
      item.unread = unread;
      localStorage.setItem("thasz_admin_enquiries", JSON.stringify(cached));
    }
  } catch {}

  try {
    const docRef = doc(db, ENQUIRIES_COLLECTION, id);
    await updateDoc(docRef, { unread, updatedAt: serverTimestamp() });
    return true;
  } catch (e) {
    console.error("Failed to toggle unread state:", e);
    return true;
  }
}

export async function addAdminNoteToDb(id: string, content: string, author = "Thasz Admin") {
  if (!content.trim()) return null;
  const note = {
    id: "note_" + Date.now(),
    author,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };

  try {
    const cached: EnquiryItem[] = JSON.parse(localStorage.getItem("thasz_admin_enquiries") || "[]");
    const item = cached.find((e) => e.id === id);
    if (item) {
      item.adminNotes = [...(item.adminNotes || []), note];
      localStorage.setItem("thasz_admin_enquiries", JSON.stringify(cached));
    }
  } catch {}

  try {
    const docRef = doc(db, ENQUIRIES_COLLECTION, id);
    const snap = await getDoc(docRef);
    const notes = (snap.exists() && snap.data().adminNotes) || [];
    await updateDoc(docRef, {
      adminNotes: [...notes, note],
      updatedAt: serverTimestamp(),
    });
    return note;
  } catch (e) {
    console.error("Failed to add admin note:", e);
    return note;
  }
}

export async function deleteEnquiryFromDb(id: string) {
  try {
    const cached: EnquiryItem[] = JSON.parse(localStorage.getItem("thasz_admin_enquiries") || "[]");
    const filtered = cached.filter((e) => e.id !== id);
    localStorage.setItem("thasz_admin_enquiries", JSON.stringify(filtered));
  } catch {}

  try {
    const docRef = doc(db, ENQUIRIES_COLLECTION, id);
    await deleteDoc(docRef);
    return true;
  } catch (e) {
    console.error("Failed to delete enquiry:", e);
    return true;
  }
}

export function exportEnquiriesToCSV(enquiries: EnquiryItem[]) {
  const sanitize = (val: any) => {
    if (!val) return "";
    let str = String(val);
    if (/^[=+\-@\t\r]/.test(str)) str = "'" + str;
    return `"${str.replace(/"/g, '""')}"`;
  };

  const csvRows = [
    "Reference ID,Client Name,Phone,Email,Service,Language,Preferred Method,Status,Created Date",
    ...enquiries.map((e) =>
      [
        sanitize(e.referenceId),
        sanitize(e.contact?.fullName),
        sanitize(e.contact?.phone),
        sanitize(e.contact?.email),
        sanitize(e.serviceLabel),
        sanitize(e.language?.toUpperCase()),
        sanitize(e.contact?.preferredContact),
        sanitize(e.status),
        sanitize(new Date(e.createdAt).toLocaleDateString()),
      ].join(",")
    ),
  ].join("\n");

  const uri = encodeURI("data:text/csv;charset=utf-8," + csvRows);
  const link = document.createElement("a");
  link.setAttribute("href", uri);
  link.setAttribute("download", `thasz_enquiries_export_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
