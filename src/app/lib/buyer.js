"use client";

// ============================================================
// Shared client helpers for the Phase 07 buyer dashboard.
// Every request carries a fresh Better Auth JWT as a Bearer token and the
// backend scopes results to the authenticated user (ownership checks).
// ============================================================

import { useCallback, useEffect, useState } from "react";
import { authClient } from "./auth-client";

export const SERVER_URL = (
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export async function getBuyerToken() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Authentication required. Please log in again.");
  }
  return data.token;
}

export async function buyerFetch(path, options = {}) {
  const token = await getBuyerToken();
  const headers = {
    Authorization: `Bearer ${token}`,
    ...(options.headers || {}),
  };

  let body = options.body;
  if (body !== undefined && !(body instanceof FormData)) {
    headers["Content-Type"] = "application/json";
    body = JSON.stringify(body);
  }

  let res;
  try {
    res = await fetch(`${SERVER_URL}${path}`, {
      ...options,
      headers,
      body,
      cache: "no-store",
    });
  } catch {
    throw new Error(
      "Can't reach the API server — make sure bechakena-server is running.",
    );
  }

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(
      data.message || data.msg || `Request failed (${res.status}).`,
    );
    error.status = res.status;
    error.code = data.code;
    error.details = data.details;
    throw error;
  }

  return data;
}

// Generic GET hook with loading/error state and a manual reload().
export function useBuyerData(path, { enabled = true } = {}) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(Boolean(enabled));
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  const reload = useCallback(() => setReloadKey((key) => key + 1), []);

  useEffect(() => {
    if (!enabled) return undefined;

    let cancelled = false;

    const run = async () => {
      try {
        setLoading(true);
        setError("");
        const result = await buyerFetch(path);
        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) {
          setError(err.message || "Failed to load data.");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    run();

    return () => {
      cancelled = true;
    };
  }, [path, enabled, reloadKey]);

  return { data, loading, error, reload, setData };
}

export const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const shortOrderId = (id) =>
  id ? `#${String(id).slice(-8).toUpperCase()}` : "—";

// Used when the receipt is fetched as a blob instead of opening a new tab.
export async function downloadOrderReceipt(orderId) {
  const token = await getBuyerToken();

  let res;
  try {
    res = await fetch(
      `${SERVER_URL}/orders/${encodeURIComponent(orderId)}/receipt`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      },
    );
  } catch {
    throw new Error(
      "Can't reach the API server — make sure bechakena-server is running.",
    );
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Could not download the receipt.");
  }

  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `bechakena-receipt-${orderId}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
