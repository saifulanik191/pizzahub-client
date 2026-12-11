import React from "react";
import { ClipboardList } from "lucide-react";

const GroupRequests = () => {
  return (
    <div className="flex min-h-[70vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <ClipboardList className="h-8 w-8" />
        </div>

        <h1 className="mt-5 text-2xl font-bold text-slate-900">
          Group Requests
        </h1>

        <p className="mt-2 text-slate-500">
          Group request management will be available soon.
        </p>
      </div>
    </div>
  );
};

export default GroupRequests;
