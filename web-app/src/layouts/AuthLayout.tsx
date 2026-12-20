import { Outlet } from 'react-router-dom';
import { Gavel } from 'lucide-react';

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-[#0a0a0c] px-4 py-10 text-white">
      <div className="mb-6 flex items-center gap-2.5">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-[#f5d7a1] text-neutral-950 shadow-lg">
          <Gavel className="h-5 w-5" />
        </span>
        <span className="font-display text-xl font-bold tracking-tight">AI Auction</span>
      </div>
      <div className="w-full max-w-md">
        <Outlet />
      </div>
    </div>
  );
}
