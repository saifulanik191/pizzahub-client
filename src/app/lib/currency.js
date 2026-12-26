// Currency helper for BechaKena.com marketplace listings.
// Stored prices are plain numbers; display them in Bangladeshi Taka.
export const formatTaka = (value) => {
  const amount = Number(value || 0);
  const safe = Number.isFinite(amount) ? amount : 0;

  return `৳${safe.toLocaleString("en-IN", {
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
};
