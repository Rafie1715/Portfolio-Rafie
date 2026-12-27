import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import {
  ArrowRight,
  Bot,
  BriefcaseBusiness,
  Code2,
  Handshake,
  LoaderCircle,
  RefreshCw,
  RotateCcw,
  Send,
  ShieldCheck,
  Wrench,
  X,
} from "lucide-react";

const MAX_MESSAGE_LENGTH = 600;
const REQUEST_TIMEOUT_MS = 20_000;

const createMessageId = () => {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID();
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
};

const createWelcomeMessage = () => ({
  id: "welcome",
  role: "model",
  translationKey: "chatbot.welcome",
  localOnly: true,
});

const actionCatalog = {
  projects: { to: "/projects" },
  about: { to: "/about" },
  workspace: { to: "/workspace" },
  contact: { to: "/contact" },
  cv: { to: "/contact?topic=cv" },
};

const getErrorTranslationKey = (code) => {
  if (code === "timeout") return "chatbot.errors.timeout";
  if (code === "rate_limit") return "chatbot.errors.rate_limit";
  if (["invalid_input", "payload_too_large"].includes(code)) return "chatbot.errors.invalid";
  if (code === "service_unavailable") return "chatbot.errors.unavailable";
  return "chatbot.errors.generic";
};

const ChatAction = ({ actionId, onNavigate, t }) => {
  const action = actionCatalog[actionId];
  if (!action) return null;

  const content = (
    <>
      <span>{t(`chatbot.actions.${actionId}`)}</span>
      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    </>
  );
  const className =
    "inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--border-active)] bg-[var(--glow-neural)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-neural)] transition-colors hover:bg-[var(--accent-neural)] hover:text-white dark:hover:text-[#05070B] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-neural)]";

  if (action.href) {
    return (
      <a href={action.href} download={action.download} className={className}>
        {content}
      </a>
    );
  }

  return (
    <Link to={action.to} onClick={onNavigate} className={className}>
      {content}
    </Link>
  );
};

const Chatbot = () => {
  const { t, i18n } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const isIndonesian = i18n.resolvedLanguage?.startsWith("id");
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(() => [createWelcomeMessage()]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const triggerRef = useRef(null);
  const requestRef = useRef(null);
  const mountedRef = useRef(true);

  const suggestions = [
    {
      id: "restup",
      icon: BriefcaseBusiness,
      label: isIndonesian ? "Tentang RestUP" : "About RestUP",
      prompt: isIndonesian
        ? "Ceritakan tentang proyek RestUP, arsitektur, dan hasilnya."
        : "Tell me about RestUP, how it was built, and its evaluation results.",
    },
    {
      id: "sentry",
      icon: Code2,
      label: isIndonesian ? "Tentang Sentry" : "About Sentry",
      prompt: isIndonesian
        ? "Bagaimana Sentry dibangun dengan React dan FastAPI?"
        : "How was Sentry built with React and FastAPI?",
    },
    {
      id: "stack",
      icon: Wrench,
      label: t("chatbot.suggestions.stack.label"),
      prompt: t("chatbot.suggestions.stack.prompt"),
    },
    {
      id: "availability",
      icon: Handshake,
      label: t("chatbot.suggestions.availability.label"),
      prompt: t("chatbot.suggestions.availability.prompt"),
    },
  ];

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      requestRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 120);
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setIsOpen(false);
        window.setTimeout(() => triggerRef.current?.focus(), 0);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({
      behavior: shouldReduceMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [isLoading, isOpen, messages, shouldReduceMotion]);

  const closePanel = () => {
    setIsOpen(false);
    window.setTimeout(() => triggerRef.current?.focus(), 0);
  };

  const resetConversation = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setMessages([createWelcomeMessage()]);
    setInput("");
    setIsLoading(false);
    window.setTimeout(() => inputRef.current?.focus(), 0);
  };

  const processMessage = async (messageText, { appendUser = true } = {}) => {
    const cleanMessage = messageText.trim();
    if (!cleanMessage || isLoading || requestRef.current) return;

    const userMessage = {
      id: createMessageId(),
      role: "user",
      text: cleanMessage,
    };
    const historyForApi = messages
      .filter((message) => !message.localOnly && message.type !== "error" && message.text)
      .slice(-8)
      .map((message) => ({ role: message.role, text: message.text }));

    if (appendUser) setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    const controller = new AbortController();
    requestRef.current = controller;
    let didTimeout = false;
    const timeoutId = window.setTimeout(() => {
      didTimeout = true;
      controller.abort();
    }, REQUEST_TIMEOUT_MS);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          message: cleanMessage,
          history: historyForApi,
          locale: isIndonesian ? "id" : "en",
        }),
        signal: controller.signal,
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const requestError = new Error("Chat request failed");
        requestError.code = response.status === 429
          ? "rate_limit"
          : data.error?.code || "provider_error";
        throw requestError;
      }

      if (typeof data.reply !== "string" || !data.reply.trim()) {
        const emptyResponseError = new Error("Empty chat response");
        emptyResponseError.code = "provider_error";
        throw emptyResponseError;
      }

      if (!mountedRef.current) return;
      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "model",
          text: data.reply.trim(),
          actions: Array.isArray(data.actions)
            ? data.actions.filter((actionId) => actionCatalog[actionId]).slice(0, 2)
            : [],
        },
      ]);
    } catch (error) {
      if (!mountedRef.current || (error.name === "AbortError" && !didTimeout)) return;

      setMessages((current) => [
        ...current,
        {
          id: createMessageId(),
          role: "model",
          type: "error",
          translationKey: getErrorTranslationKey(didTimeout ? "timeout" : error.code),
          retryText: cleanMessage,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      if (mountedRef.current) setIsLoading(false);
      if (requestRef.current === controller) requestRef.current = null;
    }
  };

  const retryMessage = (messageId, messageText) => {
    setMessages((current) => current.filter((message) => message.id !== messageId));
    processMessage(messageText, { appendUser: false });
  };

  const handleSend = (event) => {
    event.preventDefault();
    processMessage(input);
  };

  const panelMotion = shouldReduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 16, scale: 0.98 },
        animate: { opacity: 1, y: 0, scale: 1 },
        exit: { opacity: 0, y: 12, scale: 0.98 },
      };

  return (
    <>
      <AnimatePresence>
        {!isOpen && (
          <motion.button
            ref={triggerRef}
            type="button"
            aria-label={t("chatbot.open")}
            title={t("chatbot.open")}
            onClick={() => setIsOpen(true)}
            className="fixed bottom-4 right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full border border-[var(--accent-neural)]/40 bg-[var(--accent-neural)] text-white shadow-[0_12px_30px_rgba(8,145,178,0.28)] transition-transform hover:brightness-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-neural)] focus-visible:ring-offset-2 dark:text-[#05070B] dark:shadow-[0_12px_30px_rgba(34,211,238,0.24)] dark:focus-visible:ring-offset-[#05070B] sm:bottom-6 sm:right-6"
            initial={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            whileHover={shouldReduceMotion ? undefined : { scale: 1.05 }}
            whileTap={shouldReduceMotion ? undefined : { scale: 0.95 }}
          >
            <Bot className="h-6 w-6" aria-hidden="true" />
            <span
              aria-hidden="true"
              className="absolute right-0.5 top-0.5 flex h-3 w-3 rounded-full bg-[var(--accent-live)] ring-2 ring-[var(--bg-canvas)]"
            />
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {isOpen && (
          <motion.section
            {...panelMotion}
            role="dialog"
            aria-labelledby="rafie-assistant-title"
            className="fixed inset-x-3 bottom-3 z-[70] flex h-[min(640px,calc(100dvh-1.5rem))] flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl sm:left-auto sm:right-5 sm:w-[395px]"
          >
            <header className="flex shrink-0 items-center gap-3 border-b border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-4 py-3 text-[var(--text-primary)]">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-neural)] text-white dark:text-[#05070B]">
                <Bot className="h-5 w-5" aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <h2 id="rafie-assistant-title" className="truncate font-display text-sm font-semibold text-[var(--text-primary)]">
                  {t("chatbot.title")}
                </h2>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-[var(--text-muted)]">
                  <span className="size-2 rounded-full bg-[var(--accent-live)]" aria-hidden="true" />
                  <span className="truncate">{t("chatbot.status")}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={resetConversation}
                aria-label={t("chatbot.reset")}
                title={t("chatbot.reset")}
                disabled={messages.length === 1 && !isLoading}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-neural)] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={closePanel}
                aria-label={t("chatbot.close")}
                title={t("chatbot.close")}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-muted)] transition-colors hover:bg-[var(--bg-surface)] hover:text-[var(--text-primary)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-neural)]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div
              className="flex-1 space-y-3 overflow-y-auto bg-[var(--bg-canvas)]/70 p-4"
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              aria-busy={isLoading}
            >
              {messages.map((message) => {
                const isUser = message.role === "user";
                const isError = message.type === "error";

                return (
                  <div key={message.id} className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
                    <div className="max-w-[88%]">
                      <div
                        className={`whitespace-pre-wrap rounded-xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm [overflow-wrap:anywhere] ${
                          isUser
                            ? "bg-[var(--accent-neural)] text-white dark:text-[#05070B]"
                            : isError
                              ? "border border-[var(--accent-signal)]/45 bg-[var(--accent-signal)]/10 text-[var(--text-primary)]"
                              : "border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)]"
                        }`}
                      >
                        {message.translationKey ? t(message.translationKey) : message.text}
                      </div>

                      {isError && (
                        <button
                          type="button"
                          onClick={() => retryMessage(message.id, message.retryText)}
                          disabled={isLoading}
                          className="mt-2 inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-[var(--accent-signal)]/50 bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--accent-signal)] transition-colors hover:bg-[var(--accent-signal)]/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-signal)] disabled:opacity-50"
                        >
                          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                          {t("chatbot.retry")}
                        </button>
                      )}

                      {!isError && message.actions?.length > 0 && (
                        <div className="mt-2 flex flex-wrap gap-2">
                          {message.actions.map((actionId) => (
                            <ChatAction
                              key={actionId}
                              actionId={actionId}
                              onNavigate={closePanel}
                              t={t}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex justify-start" role="status">
                  <div className="flex items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3.5 py-2.5 text-sm text-[var(--text-secondary)] shadow-sm">
                    <LoaderCircle className="h-4 w-4 animate-spin text-[var(--accent-neural)] motion-reduce:animate-none" aria-hidden="true" />
                    <span>{t("chatbot.loading")}</span>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <div className="chatbot-suggestions shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2.5">
              <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-[var(--text-muted)]">
                {t("chatbot.quick_ask")}
              </p>
              <div className="grid grid-cols-2 gap-1.5">
                {suggestions.map((suggestion) => {
                  const SuggestionIcon = suggestion.icon;
                  return (
                    <button
                      key={suggestion.id}
                      type="button"
                      onClick={() => processMessage(suggestion.prompt)}
                      disabled={isLoading}
                      className="flex min-h-9 items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-2.5 py-1.5 text-left text-xs font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-active)] hover:text-[var(--accent-neural)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-neural)] disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <SuggestionIcon className="h-3.5 w-3.5 shrink-0 text-[var(--accent-neural)]" aria-hidden="true" />
                      <span className="truncate leading-tight">{suggestion.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <form onSubmit={handleSend} className="shrink-0 border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3">
              <label htmlFor="rafie-assistant-input" className="sr-only">
                {t("chatbot.input_label")}
              </label>
              <div className="flex items-center gap-2">
                <input
                  ref={inputRef}
                  id="rafie-assistant-input"
                  type="text"
                  value={input}
                  maxLength={MAX_MESSAGE_LENGTH}
                  autoComplete="off"
                  placeholder={t("chatbot.placeholder")}
                  onChange={(event) => setInput(event.target.value)}
                  className="min-w-0 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-recessed)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-muted)] focus:border-[var(--accent-neural)] focus:ring-2 focus:ring-[var(--accent-neural)]/20"
                />
                <button
                  type="submit"
                  disabled={isLoading || !input.trim()}
                  aria-label={t("chatbot.send")}
                  title={t("chatbot.send")}
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-neural)] text-white transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-neural)] disabled:cursor-not-allowed disabled:opacity-40 dark:text-[#05070B]"
                >
                  <Send className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              <p className="mt-2 flex items-start gap-1.5 text-[10px] leading-relaxed text-[var(--text-muted)]">
                <ShieldCheck className="mt-0.5 h-3 w-3 shrink-0 text-[var(--accent-live)]" aria-hidden="true" />
                <span>{t("chatbot.privacy")}</span>
              </p>
            </form>
          </motion.section>
        )}
      </AnimatePresence>
    </>
  );
};

export default Chatbot;
