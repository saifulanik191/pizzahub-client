"use client";

// Shared client helpers for Phase 08 admin marketplace pages.
// Every request carries a fresh Better Auth JWT as a Bearer token and the
// backend enforces admin-only access on every /admin route.

import { useCallback, useEffect, useState } from "react";
import { authClient } from "./auth-client";

export const SERVER_URL =
  process.env.NEXT_PUBLIC_SERVER_URL || "http://localhost:8000";

export async function getAdminToken() {
  const { data, error } = await authClient.token();
  if (error || !data?.token) {
    throw new Error("Authentication required. Please log in again.");
  }
  return data.token;
}

export async function adminFetch(path, options = {}) {
  const token = await getAdminToken();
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

export function useDebouncedValue(value, delay = 300) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}

// Generic GET hook with loading/error state and a manual reload().
export function useAdminData(path, { enabled = true } = {}) {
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
        const result = await adminFetch(path);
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
  return date.toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

export const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Stripe payment amounts are stored in the smallest currency unit (cents).
export const formatAmountInCents = (amount, currency = "usd") => {
  const value = (Number(amount) || 0) / 100;
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: String(currency || "usd").toLowerCase(),
    }).format(value);
  } catch {
    return `${value.toFixed(2)} ${String(currency || "usd").toUpperCase()}`;
  }
};
