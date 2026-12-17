"use client";

import dynamic from "next/dynamic";

const AdminConsoleClient = dynamic(() => import("@/components/AdminConsoleClient"), {
  ssr: false,
  loading: () => (
    <div className="min-h-[calc(100vh-3.5rem)] sm:min-h-[calc(100vh-4rem)] bg-[#050B14] flex flex-col items-center justify-center text-white font-sans">
      <div className="flex flex-col items-center gap-4">
        <div className="w-10 h-10 border-2 border-purple-500/30 border-t-purple-400 rounded-full animate-spin" />
        <p className="text-xs font-mono text-white/50 uppercase tracking-widest">
          Loading Admin Console...
        </p>
      </div>
    </div>
  ),
});

export default function AdminPage() {
  return <AdminConsoleClient />;
}
