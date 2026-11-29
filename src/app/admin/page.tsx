"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function AdminPage() {
  const router = useRouter();

  useEffect(() => {
    const isAuthed = typeof window !== "undefined" && Boolean(sessionStorage.getItem("thasz_admin_session"));
    if (isAuthed) {
      router.replace("/admin/dashboard");
    } else {
      router.replace("/admin/login");
    }
  }, [router]);

  return (
    <div className="min-h-screen bg-[#060606] text-white flex items-center justify-center font-mono">
      <div className="flex items-center gap-3 text-sm text-zinc-400">
        <span className="w-3 h-3 rounded-full bg-[#ED0712] animate-ping" />
        <span>AUTHENTICATING SECURE PORTAL...</span>
      </div>
    </div>
  );
}

