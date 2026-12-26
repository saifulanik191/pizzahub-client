"use client";

// ============================================================
// SHARED DASHBOARD CHARTS (Recharts)
// Doc: "Statistics cards, plus charts and graphs for quick data
// visualization" — shob dashboard overview ei duto chart use kore:
//   - StatusDonut  : status distribution (orders / listings)
//   - CountBars    : category-wise comparison
// ============================================================

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const CHART_COLORS = {
  pending: "#F59E0B",
  accepted: "#1D7A4C",
  delivered: "#0F766E",
  rejected: "#15493A",
  cancelled: "#94A3B8",
  approved: "#1D7A4C",
  inactive: "#94A3B8",
  admin: "#7C3AED",
  vendor: "#F59E0B",
  customer: "#0EA5E9",
};

const colorFor = (name) =>
  CHART_COLORS[String(name).toLowerCase()] || "#15493A";

const cardTitle =
  "text-sm font-bold uppercase tracking-wide text-[#5C6B65]";
const emptyText = "text-sm text-[#8A9691]";

const tooltipStyle = {
  borderRadius: "12px",
  border: "1px solid #E3DCD0",
  fontSize: "13px",
  fontWeight: 600,
  color: "#14201C",
};

// ============ DONUT — status distribution ============
// data: [{ name: "pending", value: 4 }, ...]
export function StatusDonut({ title, data = [], height = 230 }) {
  const total = data.reduce((sum, row) => sum + Number(row.value || 0), 0);
  const visible = data.filter((row) => Number(row.value || 0) > 0);

  return (
    <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
      <h3 className={cardTitle}>{title}</h3>

      {total === 0 ? (
        <div
          className="grid place-items-center text-center"
          style={{ minHeight: height }}
        >
          <p className={emptyText}>No data yet — it will show up here.</p>
        </div>
      ) : (
        <>
          <div style={{ height }}>
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={visible}
                  dataKey="value"
                  nameKey="name"
                  innerRadius="58%"
                  outerRadius="90%"
                  paddingAngle={3}
                  stroke="none"
                >
                  {visible.map((row) => (
                    <Cell key={row.name} fill={colorFor(row.name)} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={tooltipStyle}
                  formatter={(value, name) => [
                    value,
                    String(name).toUpperCase(),
                  ]}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend — shob value 0 holeo dekhabe na */}
          <div className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-2">
            {visible.map((row) => (
              <span
                key={row.name}
                className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-[#5C6B65]"
              >
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: colorFor(row.name) }}
                />
                {row.name} · {row.value}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

// ============ BARS — count comparison ============
// data: [{ name: "Sellers", value: 2 }, ...]
export function CountBars({ title, data = [], height = 230, color = "#15493A" }) {
  const total = data.reduce((sum, row) => sum + Number(row.value || 0), 0);

  return (
    <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
      <h3 className={cardTitle}>{title}</h3>

      {total === 0 ? (
        <div
          className="grid place-items-center text-center"
          style={{ minHeight: height }}
        >
          <p className={emptyText}>No data yet — it will show up here.</p>
        </div>
      ) : (
        <div style={{ height }}>
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 16, right: 8, left: -18, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EFEBE3" vertical={false} />

              <XAxis
                dataKey="name"
                tick={{ fontSize: 12, fontWeight: 700, fill: "#5C6B65" }}
                tickLine={false}
                axisLine={{ stroke: "#E3DCD0" }}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fontWeight: 700, fill: "#8A9691" }}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip
                cursor={{ fill: "#F7F4EE" }}
                contentStyle={tooltipStyle}
              />

              <Bar dataKey="value" radius={[8, 8, 0, 0]} maxBarSize={56} fill={color}>
                {data.map((row) => (
                  <Cell key={row.name} fill={row.color || color} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}

// ============ TREND LINES — monthly trends ============
// data: [{ label: "Jan 26", users: 3, listings: 1, orders: 1 }, ...]
// series: [{ key: "users", name: "Users", color: "#15493A" }, ...]
export function TrendLines({ title, data = [], series = [], height = 260 }) {
  const total = data.reduce(
    (sum, row) =>
      sum +
      series.reduce((seriesSum, item) => seriesSum + Number(row[item.key] || 0), 0),
    0,
  );

  return (
    <div className="rounded-2xl border border-[#E3DCD0] bg-white p-5">
      <h3 className={cardTitle}>{title}</h3>

      {total === 0 ? (
        <div
          className="grid place-items-center text-center"
          style={{ minHeight: height }}
        >
          <p className={emptyText}>No data yet — it will show up here.</p>
        </div>
      ) : (
        <div style={{ height }} className="mt-3">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={data}
              margin={{ top: 10, right: 12, left: -18, bottom: 0 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EFEBE3" vertical={false} />

              <XAxis
                dataKey="label"
                interval="preserveStartEnd"
                tick={{ fontSize: 11, fontWeight: 700, fill: "#5C6B65" }}
                tickLine={false}
                axisLine={{ stroke: "#E3DCD0" }}
              />

              <YAxis
                allowDecimals={false}
                tick={{ fontSize: 12, fontWeight: 700, fill: "#8A9691" }}
                tickLine={false}
                axisLine={false}
              />

              <Tooltip contentStyle={tooltipStyle} />

              <Legend
                wrapperStyle={{ fontSize: "12px", fontWeight: 700, color: "#5C6B65" }}
              />

              {series.map((item) => (
                <Line
                  key={item.key}
                  type="monotone"
                  dataKey={item.key}
                  name={item.name}
                  stroke={item.color}
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                  activeDot={{ r: 5 }}
                />
              ))}
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
}
