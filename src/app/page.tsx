'use client';

import { AnamPlayer } from "@/components/AnamPlayer";

export default function Home() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <div className="w-full max-w-5xl">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2">Anam AI Demo</h1>
          <p className="text-slate-400">Experience real-time AI conversation</p>
        </div>
        <AnamPlayer />
      </div>
    </div>
  );
}
