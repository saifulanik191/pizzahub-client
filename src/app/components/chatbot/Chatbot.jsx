"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  Loader2,
  MessageCircle,
  RotateCcw,
  RotateCw,
  Send,
  X,
} from "lucide-react";

import { authClient } from "@/app/lib/auth-client";
import ChatListingCard from "./ChatListingCard";

// ============================================================
// AI SELLER — GLOBAL FLOATING CHAT WIDGET
// Mounted once in the root layout, so every page gets the
// "Need a hand?" bubble and popup. It only talks to the same-
// origin `/api/chat` route — the Gemini key never reaches the
// browser. Listing cards come from the server's MongoDB search,
// never from model-written text.
// ============================================================

const MAX_MESSAGE_LENGTH = 600;
const MAX_HISTORY_MESSAGES = 12;

const WELCOME_TEXT =
  "Hi there! Looking for something special? Tell me what you need and I'll help you find it.";

const SUGGESTIONS = [
  {
    label: "Furniture under 10,000",
    query: "Show me furniture under 10,000 BDT.",
  },
  {
    label: "How do I sell?",
    query: "How do I sell an item on BechaKena?",
  },
];

// Renders **bold** segments safely without injecting HTML.
function renderRichText(text) {
  const segments = String(text || "").split(/(\*\*[^*\n]+\*\*)/g);
  return segments.map((segment, index) => {
    if (
      segment.startsWith("**") &&
      segment.endsWith("**") &&
      segment.length > 4
    ) {
      return (
        <strong key={index} className="font-extrabold">
          {segment.slice(2, -2)}
        </strong>
      );
    }
    return <span key={index}>{segment}</span>;
  });
}

function TypingIndicator() {
  return (
    <div
      className="flex justify-start"
      role="status"
      aria-label="AI Seller is typing"
    >
      <div className="inline-flex items-center gap-2 rounded-2xl rounded-tl-md bg-paper-deep/70 px-3.5 py-2.5">
        <span className="flex items-center gap-1" aria-hidden="true">
          {[0, 150, 300].map((delay) => (
            <span
              key={delay}
              className="h-1.5 w-1.5 animate-bounce rounded-full bg-brand-600 motion-reduce:animate-none"
              style={{ animationDelay: `${delay}ms` }}
            />
          ))}
        </span>
        <span className="text-[11.5px] font-semibold text-muted">
          AI Seller is checking live listings…
        </span>
      </div>
    </div>
  );
}

function AssistantMessage({ message }) {
  const listings = Array.isArray(message.listings) ? message.listings : [];
  const alternatives = Array.isArray(message.alternatives)
    ? message.alternatives
    : [];
  const categories = Array.isArray(message.categories)
    ? message.categories
    : [];

  return (
    <div className="flex flex-col items-start gap-2.5">
      <div className="max-w-[92%] whitespace-pre-line break-words rounded-2xl rounded-tl-md bg-paper-deep/70 px-3.5 py-2.5 text-sm leading-6 text-ink">
        {renderRichText(message.content)}
      </div>

      {listings.length > 0 && (
        <section aria-label="Matching listings" className="w-full space-y-1.5">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-brand-700">
            Matching listings · {listings.length}
          </p>
          <div className="space-y-2">
            {listings.map((listing) => (
              <ChatListingCard key={listing.id} listing={listing} />
            ))}
          </div>
        </section>
      )}

      {alternatives.length > 0 && (
        <section
          aria-label="Closest options outside your filters"
          className="w-full space-y-1.5 rounded-2xl border border-accent-200 bg-accent-50/70 p-2.5"
        >
          <p className="flex items-center gap-1 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-accent-600">
            <AlertTriangle aria-hidden="true" className="h-3 w-3 shrink-0" />
            Closest options outside your filters
          </p>
          <div className="space-y-2">
            {alternatives.map((listing) => (
              <ChatListingCard
                key={listing.id}
                listing={listing}
                tone="alternative"
              />
            ))}
          </div>
        </section>
      )}

      {categories.length > 0 && (
        <section aria-label="Suggested categories" className="w-full space-y-1.5">
          <p className="text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-muted">
            Browse categories
          </p>
          <div className="flex flex-wrap gap-1.5">
            {categories.map((category) => (
              <Link
                key={category.name}
                href={category.url}
                className="inline-flex items-center gap-1 rounded-full border border-line bg-white px-2.5 py-1 text-[11px] font-bold text-ink transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800"
              >
                {category.name}
                <span className="rounded-full bg-paper px-1.5 py-0.5 text-[9.5px] font-extrabold text-muted">
                  {category.count}
                </span>
                <ArrowUpRight
                  aria-hidden="true"
                  className="h-3 w-3 text-subtle"
                />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ErrorBubble({ message, onRetry, disabled }) {
  const isAuthError = message.code === "UNAUTHORIZED";

  return (
    <div className="flex justify-start" role="alert">
      <div className="max-w-[92%] rounded-2xl rounded-tl-md border border-danger/20 bg-danger-soft px-3.5 py-2.5 text-sm leading-6 text-danger">
        <p className="flex items-center gap-1.5 font-extrabold">
          <AlertTriangle aria-hidden="true" className="h-4 w-4 shrink-0" />
          AI Seller couldn&apos;t finish that
        </p>
        <p className="mt-1 whitespace-pre-line break-words">{message.content}</p>

        {isAuthError ? (
          <Link
            href="/login"
            className="mt-2.5 inline-flex h-8 items-center gap-1.5 rounded-full bg-brand-700 px-3 text-xs font-bold text-white transition hover:bg-brand-800"
          >
            Log in
            <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
          </Link>
        ) : message.retryText ? (
          <button
            type="button"
            onClick={onRetry}
            disabled={disabled}
            className="mt-2.5 inline-flex items-center gap-1.5 rounded-full border border-danger/30 bg-white px-3 py-1.5 text-xs font-bold text-danger transition hover:bg-danger hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RotateCw
              aria-hidden="true"
              className={`h-3.5 w-3.5 ${disabled ? "animate-spin" : ""}`}
            />
            Try again
          </button>
        ) : null}
      </div>
    </div>
  );
}

export default function Chatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [status, setStatus] = useState({
    loaded: false,
    configured: true,
    requireAuth: true,
  });

  const { data: session, isPending: sessionPending } = authClient.useSession();
  const userId = session?.user?.id || null;
  const lastSettledUserRef = useRef(undefined);

  const idRef = useRef(0);
  const scrollRef = useRef(null);
  const inputRef = useRef(null);

  const nextId = () => {
    idRef.current += 1;
    return `ai-seller-msg-${idRef.current}`;
  };

  // Ask the route whether chat is configured and whether login is required.
  useEffect(() => {
    let active = true;

    const loadStatus = async () => {
      try {
        const response = await fetch("/api/chat", {
          headers: { Accept: "application/json" },
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = await response.json();
        if (!active) return;
        setStatus({
          loaded: true,
          configured: data?.configured !== false,
          requireAuth: data?.requireAuth !== false,
        });
      } catch {
        // The first message will surface connection errors gracefully.
      }
    };

    loadStatus();
    return () => {
      active = false;
    };
  }, []);

  // Open the popup when an old /assistant bookmark lands on /?chat=open.
  useEffect(() => {
    const initial = new URLSearchParams(window.location.search);
    if (initial.get("chat") !== "open") return;

    // Deferred so the popup opens after hydration settles; the URL is cleaned
    // inside the timer so React Strict Mode's double effect still sees it.
    const timer = window.setTimeout(() => {
      setIsOpen(true);

      const params = new URLSearchParams(window.location.search);
      params.delete("chat");
      const query = params.toString();
      window.history.replaceState(
        null,
        "",
        `${window.location.pathname}${query ? `?${query}` : ""}${window.location.hash}`,
      );
    }, 0);

    return () => window.clearTimeout(timer);
  }, []);

  // Close on Escape while open.
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen]);

  // Focus the input when the popup opens.
  useEffect(() => {
    if (!isOpen) return;

    const timer = window.setTimeout(() => {
      inputRef.current?.focus();
    }, 80);

    return () => window.clearTimeout(timer);
  }, [isOpen]);

  // Keep the newest message in view.
  useEffect(() => {
    if (!isOpen) return;
    const element = scrollRef.current;
    if (!element) return;
    element.scrollTo({ top: element.scrollHeight, behavior: "smooth" });
  }, [isOpen, messages, isLoading, sessionPending, userId]);

  // Clear the conversation if the signed-in account changes (privacy).
  useEffect(() => {
    if (sessionPending) return;

    if (lastSettledUserRef.current === undefined) {
      lastSettledUserRef.current = userId;
      return;
    }

    if (lastSettledUserRef.current !== userId) {
      lastSettledUserRef.current = userId;
      setMessages([]);
      setInput("");
    }
  }, [sessionPending, userId]);

  const needsLogin =
    status.requireAuth && !sessionPending && !userId;
  const unavailable = status.loaded && !status.configured;
  const composerDisabled = isLoading || needsLogin || unavailable;
  const canSend = !composerDisabled && input.trim().length > 0;

  const requestAssistant = async (text, priorMessages) => {
    const history = priorMessages
      .filter(
        (item) =>
          (item.role === "user" || item.role === "assistant") &&
          typeof item.content === "string" &&
          item.content.trim(),
      )
      .slice(-MAX_HISTORY_MESSAGES)
      .map((item) => ({ role: item.role, content: item.content }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify({ message: text, history }),
      });

      let data = null;
      try {
        data = await response.json();
      } catch {
        data = null;
      }

      if (response.status === 401) {
        return {
          id: nextId(),
          role: "error",
          code: "UNAUTHORIZED",
          content:
            data?.error ||
            "Please log in to chat with AI Seller.",
          retryText: text,
        };
      }

      if (
        !response.ok ||
        !data ||
        typeof data.reply !== "string" ||
        !data.reply.trim()
      ) {
        return {
          id: nextId(),
          role: "error",
          code: data?.code || "AI_ERROR",
          content:
            data?.error ||
            "AI Seller couldn't complete that request right now. Please try again in a moment.",
          retryText: text,
        };
      }

      return {
        id: nextId(),
        role: "assistant",
        content: data.reply.trim(),
        listings: Array.isArray(data.listings) ? data.listings : [],
        alternatives: Array.isArray(data.alternatives)
          ? data.alternatives
          : [],
        categories: Array.isArray(data.categories) ? data.categories : [],
      };
    } catch {
      return {
        id: nextId(),
        role: "error",
        code: "NETWORK_ERROR",
        content:
          "Couldn't reach AI Seller. Please check your connection and try again.",
        retryText: text,
      };
    }
  };

  const handleSend = async (rawText) => {
    const text = String(rawText ?? input)
      .replace(/\s+/g, " ")
      .trim();

    if (
      !text ||
      text.length > MAX_MESSAGE_LENGTH ||
      isLoading ||
      needsLogin ||
      unavailable
    ) {
      return;
    }

    const userMessage = { id: nextId(), role: "user", content: text };
    const baseMessages = [...messages, userMessage];

    setMessages(baseMessages);
    setInput("");
    setIsLoading(true);

    const assistantMessage = await requestAssistant(text, messages);

    setMessages([...baseMessages, assistantMessage]);
    setIsLoading(false);
  };

  const handleRetry = async (errorMessage) => {
    if (isLoading || !errorMessage?.retryText || needsLogin) return;

    const index = messages.findIndex((item) => item.id === errorMessage.id);
    if (index === -1) return;

    // Messages up to (and including) the user message that failed.
    const baseMessages = messages.slice(0, index);
    const priorMessages =
      baseMessages[baseMessages.length - 1]?.role === "user"
        ? baseMessages.slice(0, -1)
        : baseMessages;

    setIsLoading(true);

    const assistantMessage = await requestAssistant(
      errorMessage.retryText,
      priorMessages,
    );

    setMessages([...baseMessages, assistantMessage]);
    setIsLoading(false);
  };

  const handleReset = () => {
    if (isLoading) return;
    setMessages([]);
    setInput("");
    inputRef.current?.focus();
  };

  const hasConversation = messages.length > 0;

  return (
    <div className="fixed bottom-5 right-5 z-[60] flex flex-col items-start gap-3 print:hidden">
      {isOpen && (
        <section
          id="ai-seller-panel"
          role="dialog"
          aria-labelledby="ai-seller-title"
          className="flex h-[min(74dvh,34rem)] w-[min(25rem,calc(100vw-2.5rem))] flex-col overflow-hidden rounded-[1.75rem] border border-line/70 bg-white shadow-lift"
        >
          {/* ============ HEADER ============ */}
          <header className="flex items-start justify-between gap-3 bg-brand-700 px-5 py-4 text-white">
            <div className="min-w-0">
              <h2
                id="ai-seller-title"
                className="text-base font-extrabold tracking-[-0.01em] text-white"
              >
                AI Seller
              </h2>
              <p className="mt-0.5 text-xs font-medium text-white/85">
                Here to help you find a good thing
              </p>
            </div>

            <div className="-mr-1 -mt-0.5 flex shrink-0 items-center gap-1">
              {hasConversation && (
                <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  aria-label="Start a new chat"
                  title="New chat"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/85 transition hover:bg-white/15 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <RotateCcw aria-hidden="true" className="h-4 w-4" />
                </button>
              )}

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white/90 transition hover:bg-white/15 hover:text-white"
              >
                <X aria-hidden="true" className="h-5 w-5" />
              </button>
            </div>
          </header>

          {/* ============ MESSAGES ============ */}
          <div
            ref={scrollRef}
            role="log"
            aria-live="polite"
            aria-label="Conversation with AI Seller"
            className="flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto bg-white px-4 py-4"
          >
            <div className="flex justify-start">
              <p className="max-w-[92%] rounded-2xl rounded-tl-md bg-paper-deep/70 px-3.5 py-2.5 text-sm leading-6 text-ink">
                {WELCOME_TEXT}
              </p>
            </div>

            {needsLogin && !hasConversation && (
              <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-xs leading-5 text-accent-600">
                <p className="font-extrabold text-ink">
                  Log in to chat with AI Seller
                </p>
                <p className="mt-1">
                  Sign in to your BechaKena account to ask about products,
                  orders and selling.
                </p>
                <Link
                  href="/login"
                  className="mt-2.5 inline-flex h-9 items-center gap-1.5 rounded-full bg-brand-700 px-4 text-xs font-bold text-white transition hover:bg-brand-800"
                >
                  Log in
                  <ArrowRight aria-hidden="true" className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}

            {unavailable && (
              <div className="rounded-2xl border border-accent-200 bg-accent-50 px-4 py-3 text-xs leading-5 text-accent-600">
                AI Seller isn&apos;t available right now. Please try again
                later.
              </div>
            )}

            {messages.map((message) => {
              if (message.role === "user") {
                return (
                  <div key={message.id} className="flex justify-end">
                    <p className="max-w-[85%] whitespace-pre-line break-words rounded-2xl rounded-br-md bg-brand-700 px-3.5 py-2.5 text-sm leading-6 text-white shadow-[0_10px_24px_-18px_rgba(21,73,58,0.9)]">
                      {message.content}
                    </p>
                  </div>
                );
              }

              if (message.role === "error") {
                return (
                  <ErrorBubble
                    key={message.id}
                    message={message}
                    disabled={isLoading}
                    onRetry={() => handleRetry(message)}
                  />
                );
              }

              return <AssistantMessage key={message.id} message={message} />;
            })}

            {isLoading && <TypingIndicator />}
          </div>

          {/* ============ SUGGESTIONS (first open only) ============ */}
          {!hasConversation && !needsLogin && !unavailable && (
            <div className="flex flex-wrap gap-2 bg-white px-4 pb-3">
              {SUGGESTIONS.map((suggestion) => (
                <button
                  key={suggestion.label}
                  type="button"
                  onClick={() => handleSend(suggestion.query)}
                  disabled={isLoading}
                  className="rounded-full border border-line bg-white px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-brand-300 hover:bg-brand-50 hover:text-brand-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {suggestion.label}
                </button>
              ))}
            </div>
          )}

          {/* ============ COMPOSER ============ */}
          <form
            onSubmit={(event) => {
              event.preventDefault();
              handleSend();
            }}
            className="border-t border-line-soft bg-white px-4 pb-3 pt-3"
          >
            <div className="flex items-center gap-2">
              <label htmlFor="ai-seller-input" className="sr-only">
                Message AI Seller
              </label>
              <input
                id="ai-seller-input"
                ref={inputRef}
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                maxLength={MAX_MESSAGE_LENGTH}
                disabled={composerDisabled}
                autoComplete="off"
                enterKeyHint="send"
                placeholder={
                  needsLogin
                    ? "Log in to ask AI Seller..."
                    : unavailable
                      ? "AI Seller is unavailable"
                      : "Ask me anything..."
                }
                className="h-11 min-w-0 flex-1 rounded-xl border border-line bg-white px-3.5 text-sm text-ink outline-none transition placeholder:text-subtle hover:border-brand-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 disabled:cursor-not-allowed disabled:bg-paper/70 disabled:opacity-70"
              />
              <button
                type="submit"
                disabled={!canSend}
                aria-label={isLoading ? "AI Seller is replying" : "Send message"}
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-brand-700 text-white shadow-[0_10px_22px_-14px_rgba(21,73,58,0.9)] transition hover:bg-brand-800 disabled:cursor-not-allowed disabled:opacity-40"
              >
                {isLoading ? (
                  <Loader2
                    aria-hidden="true"
                    className="h-4 w-4 animate-spin"
                  />
                ) : (
                  <Send aria-hidden="true" className="h-4 w-4" />
                )}
              </button>
            </div>
          </form>
        </section>
      )}

      {/* ============ FLOATING BUTTON ============ */}
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-controls="ai-seller-panel"
        aria-label={isOpen ? "Close AI Seller chat" : "Open AI Seller chat"}
        className="flex items-center gap-2 rounded-full bg-brand-700 px-4 py-4 font-bold text-white shadow-xl transition hover:bg-brand-800 sm:px-5"
      >
        <MessageCircle aria-hidden="true" className="h-5 w-5 shrink-0" />
        <span className="hidden sm:inline">Need a hand?</span>
      </button>
    </div>
  );
}
