"use client";

import { useEffect, useState } from "react";
import { seedDatabase } from "@/lib/seed";

export default function DatabaseProvider({ children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    seedDatabase().then(() => setReady(true));
  }, []);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0a0a1a]">
        <div className="flex flex-col items-center gap-4">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent" />
          <p className="text-sm text-zinc-400 animate-pulse">Memuat data...</p>
        </div>
      </div>
    );
  }

  return children;
}
