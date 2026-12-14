// ============ LOADING STATE — Browse Menu (/menu) ============
// Doc: "Loading page and states" — menu data fetch howa porjonto
// meaningful loader dekhabe (route-level Suspense).

import { Loader2 } from "lucide-react";

export default function MenuLoading() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center bg-white py-20">
      <Loader2 className="h-9 w-9 animate-spin text-[#f12f2b]" />

      <p className="mt-4 text-sm font-bold uppercase tracking-wide text-slate-500">
        Loading the menu...
      </p>
    </div>
  );
}
