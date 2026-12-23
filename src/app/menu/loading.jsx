// ============ LOADING STATE — Browse Listings (/menu) ============
// Route-level Suspense loader while listings are fetched.

import { Loader2 } from "lucide-react";

export default function MenuLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white py-20">
      <Loader2 className="h-9 w-9 animate-spin text-[#21614F]" />

      <p className="mt-4 text-sm font-bold uppercase tracking-wide text-slate-500">
        Loading listings...
      </p>
    </div>
  );
}
