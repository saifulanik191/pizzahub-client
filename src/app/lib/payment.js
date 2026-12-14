// ============================================================
// PAYMENT API (Step 14)
// Backend er Payment Verification API call korar function.
// Backend Stripe diye session verify kore — frontend er kono
// dawa trust kora hoy na.
// ============================================================

const BASE_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

// POST /payments/verify — success page theke session_id jay,
// backend Stripe theke payment status niye premium activate kore.
export const checkoutVerify = async (sessionId, token) => {
  const response = await fetch(`${BASE_URL}/payments/verify`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify({ sessionId }),
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));

  return { ok: response.ok, ...data };
};

// GET /payments/subscription-status — nijer plan (premium/free) status.
// better-auth session cookie-cache stale hote pare, tai DB-i theke ashe.
export const getSubscriptionStatus = async (token) => {
  const response = await fetch(`${BASE_URL}/payments/subscription-status`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Failed to fetch subscription status");
  }

  return data;
};
