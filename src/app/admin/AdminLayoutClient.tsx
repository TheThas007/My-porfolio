"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import Link from "next/link";
import { fetchAdminEnquiries } from "@/lib/ask-thasz/enquiry-api";

interface NavItem {
  label: string;
  href: string;
  icon: string;
  isEnquiries?: boolean;
}

const navItems: NavItem[] = [
  { label: "Dashboard", href: "/admin/dashboard", icon: "📊" },
  { label: "AI Enquiries", href: "/admin/enquiries", icon: "💬", isEnquiries: true },
  { label: "Projects", href: "/admin/projects", icon: "🚀" },
  { label: "Services", href: "/admin/services", icon: "🛠️" },
  { label: "Skills", href: "/admin/skills", icon: "⚡" },
  { label: "Tech Journey", href: "/admin/journey", icon: "🖼️" },
  { label: "Site Settings", href: "/admin/settings", icon: "⚙️" },
];

export default function AdminLayoutClient({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [authed, setAuthed] = useState<boolean | null>(null);
  const [unreadEnquiries, setUnreadEnquiries] = useState(0);

  useEffect(() => {
    if (pathname === "/admin/login") {
      setAuthed(true);
      return;
    }
    const hasSession = typeof window !== "undefined" && Boolean(sessionStorage.getItem("thasz_admin_session"));
    if (hasSession) {
      setAuthed(true);
    } else {
      setAuthed(false);
      router.replace("/admin/login");
    }
  }, [pathname, router]);

  useEffect(() => {
    const check = async () => {
      try {
        const list = await fetchAdminEnquiries();
        const unread = list.filter((e) => e.unread).length;
        setUnreadEnquiries(unread);
      } catch (e) {}
    };
    check();
    const timer = setInterval(check, 15000);
    return () => clearInterval(timer);
  }, []);

  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  if (!authed) {
    return (
      <div className="min-h-screen bg-[#060606] text-white flex items-center justify-center font-mono">
        <div className="flex items-center gap-3 text-sm text-zinc-400">
          <span className="w-3 h-3 rounded-full bg-[#ED0712] animate-ping" />
          <span>VERIFYING ADMIN AUTHENTICATION...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#060606] text-zinc-100 font-sans flex flex-col md:flex-row">
      <aside className="w-full md:w-64 bg-[#090909] border-b md:border-b-0 md:border-r border-zinc-800 p-6 flex flex-col justify-between shrink-0">
        <div>
          <div className="flex items-center justify-between pb-6 mb-6 border-b border-zinc-800">
            <Link
              href="/admin/dashboard"
              className="font-black text-xl font-mono uppercase tracking-tight text-white"
            >
              THASZ<span className="text-[#ED0712]">.</span> CONTROL
            </Link>
            <span className="text-[10px] font-mono text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
              v1.0 LIVE
            </span>
          </div>

          <nav className="flex flex-col gap-1.5 font-mono text-xs uppercase font-bold">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center justify-between px-4 py-3 rounded-xl transition-all duration-200 ${
                    active
                      ? "bg-[#ED0712] text-white shadow-lg shadow-[#ED0712]/20"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-900"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-base">{item.icon}</span>
                    <span>{item.label}</span>
                  </div>
                  {item.isEnquiries && unreadEnquiries > 0 && (
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-mono bg-white text-[#ED0712] font-black">
                      {unreadEnquiries}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="pt-6 mt-6 border-t border-zinc-800 flex flex-col gap-3 font-mono">
          <div className="text-[11px] text-zinc-400 truncate">
            <span className="block text-[9px] text-zinc-500 uppercase">Logged in as:</span>
            <span className="text-white font-bold">thasmilan0@gmail.com</span>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem("thasz_admin_session");
              sessionStorage.removeItem("thasz_admin_email");
              setAuthed(false);
              router.replace("/admin/login");
            }}
            className="w-full py-2.5 bg-zinc-900 hover:bg-red-500/20 hover:text-red-400 text-zinc-300 text-xs font-bold uppercase rounded-xl transition-colors border border-zinc-800 flex items-center justify-center gap-2 cursor-pointer"
          >
            <span>LOGOUT</span>
            <span>↳</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 sm:p-10 overflow-y-auto">{children}</main>
    </div>
  );
}

