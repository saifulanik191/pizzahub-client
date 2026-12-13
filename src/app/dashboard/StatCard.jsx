"use client";

// ============ SHARED STAT CARD FOR ALL DASHBOARD OVERVIEWS ============
const toneStyles = {
  red: "bg-[#FCE8E5] text-[#B92D24]",
  amber: "bg-[#FFF3D1] text-[#B07C00]",
  green: "bg-[#E7F6EC] text-[#157F3D]",
  dark: "bg-[#F5EDDF] text-[#242424]",
};

const StatCard = ({ icon: Icon, label, value, hint, tone = "red" }) => {
  return (
    <div className="rounded-2xl border border-[#E9DDCA] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center gap-3">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneStyles[tone] || toneStyles.red}`}
        >
          <Icon className="h-5 w-5" />
        </span>

        <p className="text-sm font-semibold text-[#77716C]">{label}</p>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-[#242424]">{value}</p>

      {hint && <p className="mt-1 text-xs text-[#A39A8F]">{hint}</p>}
    </div>
  );
};

export default StatCard;
