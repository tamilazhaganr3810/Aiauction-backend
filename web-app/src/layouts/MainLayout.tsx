import { Outlet } from 'react-router-dom';
import { Gavel } from 'lucide-react';

export function MainLayout() {
  return (
    <div className="min-h-screen bg-neutral-950 text-white flex flex-col">
      <header className="border-b border-white/10 bg-neutral-900/80 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5">
          <div className="flex items-center gap-2.5 font-semibold tracking-tight">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#f5d7a1] text-neutral-950">
              <Gavel className="h-4 w-4" />
            </span>
            <span>AI Auction</span>
          </div>
          <span className="text-xs text-neutral-400">React + Vite + TypeScript</span>
        </div>
      </header>
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
