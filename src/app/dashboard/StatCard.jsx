"use client";

// ============ SHARED STAT CARD FOR ALL DASHBOARD OVERVIEWS ============
const toneStyles = {
  red: "bg-[#EEF5F2] text-[#15493A]",
  amber: "bg-[#FDF6EA] text-[#AD661C]",
  green: "bg-[#E8F6EE] text-[#1D7A4C]",
  dark: "bg-[#F7F4EE] text-[#14201C]",
};

const StatCard = ({ icon: Icon, label, value, hint, tone = "red" }) => {
  return (
    <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md">
      <div className="flex items-center gap-3">
        <span
          className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${toneStyles[tone] || toneStyles.red}`}
        >
          <Icon className="h-5 w-5" />
        </span>

        <p className="text-sm font-semibold text-[#5C6B65]">{label}</p>
      </div>

      <p className="mt-4 text-3xl font-extrabold text-[#14201C]">{value}</p>

      {hint && <p className="mt-1 text-xs text-[#8A9691]">{hint}</p>}
    </div>
  );
};

export default StatCard;
