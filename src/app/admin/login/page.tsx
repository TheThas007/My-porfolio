"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithEmailAndPassword } from "firebase/auth";
import { auth } from "@/lib/firebase";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("thasmilan0@gmail.com");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && sessionStorage.getItem("thasz_admin_session")) {
      router.replace("/admin/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const expectedPassword = process.env.NEXT_PUBLIC_ADMIN_PASSWORD || "Thasz@2026";
    const normalizedEmail = email.trim().toLowerCase();

    // 1. Try Firebase Authentication
    try {
      const user = (await signInWithEmailAndPassword(auth, email, password)).user;
      sessionStorage.setItem("thasz_admin_session", "true");
      sessionStorage.setItem("thasz_admin_email", user.email || email);
      router.push("/admin/dashboard");
      return;
    } catch (err: any) {
      // 2. Direct Admin Password check (if Firebase Auth user is not registered in Firebase Console)
      if (normalizedEmail === "thasmilan0@gmail.com" && password === expectedPassword) {
        sessionStorage.setItem("thasz_admin_session", "true");
        sessionStorage.setItem("thasz_admin_email", email);
        router.push("/admin/dashboard");
        return;
      }

      // 3. Reject invalid credentials
      setError("Incorrect email or password. Please enter valid admin credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#060606] text-white flex items-center justify-center p-4 relative overflow-hidden font-mono">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#ED0712]/10 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] bg-[size:3rem_3rem]" />
      <div className="w-full max-w-md bg-[#090909] border border-zinc-800 p-8 sm:p-10 rounded-2xl shadow-2xl relative z-10">
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3 py-1 bg-[#ED0712]/10 border border-[#ED0712]/30 rounded-full text-[11px] text-[#ED0712] font-bold tracking-widest uppercase mb-3">
            <span className="w-2 h-2 rounded-full bg-[#ED0712] animate-pulse" />
            <span>AUTHENTICATION GATEWAY</span>
          </div>
          <h1 className="text-3xl font-black tracking-tight uppercase text-white font-mono">
            THASZ<span className="text-[#ED0712]">.</span> ADMIN
          </h1>
          <p className="text-zinc-400 text-xs mt-2">
            Enter Admin credentials to manage dynamic portfolio content.
          </p>
        </div>

        {error && (
          <div className="p-3.5 mb-6 bg-red-500/10 border border-red-500/30 rounded-xl text-red-400 text-xs font-mono leading-relaxed">
            ⚠️ {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="thasmilan0@gmail.com"
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#ED0712] focus:ring-1 focus:ring-[#ED0712] transition-colors"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider mb-2">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              className="w-full px-4 py-3 bg-zinc-900 border border-zinc-800 rounded-xl text-sm text-white placeholder:text-zinc-600 focus:outline-none focus:border-[#ED0712] focus:ring-1 focus:ring-[#ED0712] transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-[#ED0712] hover:bg-[#c8050e] text-white font-black text-xs uppercase tracking-widest rounded-xl transition-all duration-200 shadow-lg shadow-[#ED0712]/25 mt-2 active:scale-[0.99] disabled:opacity-75 cursor-pointer"
          >
            {loading ? "AUTHENTICATING..." : "SIGN IN TO DASHBOARD ↗"}
          </button>
        </form>

        <div className="mt-8 text-center pt-6 border-t border-zinc-900 text-[10px] text-zinc-500 uppercase tracking-wider">
          PROTECTED BY THASZ SECURITY & FIREBASE AUTH
        </div>
      </div>
    </div>
  );
}
