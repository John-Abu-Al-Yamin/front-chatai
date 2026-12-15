import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { LuCircleAlert, LuRefreshCw, LuUtensilsCrossed } from "react-icons/lu";
import AssistantMessage from "./AssistantMessage";
import TypingIndicator from "./TypingIndicator";
import UserMessage from "./UserMessage";

const FALLBACK_SUGGESTION_KEYS = [
  "chat.suggestions.showPizza",
  "chat.suggestions.vegetarian",
  "chat.suggestions.spicy",
  "chat.suggestions.popular",
  "chat.suggestions.reservation",
];

function SuggestionChips({
  suggestions = [],
  onSend,
  isPending = false,
  loading = false,
  error = false,
  label,
}) {
  const { t } = useTranslation();
  const showFallback = !loading && !error && suggestions.length === 0;
  const items = suggestions.length > 0
    ? suggestions.map((s) => ({ key: s.text, text: s.text }))
    : showFallback
      ? FALLBACK_SUGGESTION_KEYS.map((key) => ({ key, text: t(key) }))
      : [];

  return (
    <div className="w-full">
      {label ? <p className="mb-2 px-1 text-2xs font-semibold uppercase tracking-[0.14em] text-text-subtle">{label}</p> : null}
      <div role="group" aria-label={t("chat.suggestedQuestions")} className="flex flex-wrap gap-2.5">
        {loading
          ? Array.from({ length: 5 }).map((_, i) => (
              <span key={i} className="welcome-prompt-chip h-10 w-32 animate-pulse rounded-full" aria-hidden="true" />
            ))
          : items.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => onSend?.(item.text)}
                disabled={isPending || !onSend}
                className="welcome-prompt-chip rounded-full px-4 py-2.5 text-sm-plus font-medium text-text-body disabled:cursor-not-allowed disabled:opacity-55"
              >
                {item.text}
              </button>
            ))}
      </div>
      {error && !loading ? (
        <p className="mt-2 px-1 text-xs-plus text-text-muted">{t("chat.suggestionsUnavailable")}</p>
      ) : null}
    </div>
  );
}

/**
 * Chronological scrollable message list with welcome state, dynamic suggestions, typing indicator, and error retry.
 */
function MessageList({
  messages = [],
  isPending = false,
  errorMessage = null,
  onRetry,
  onSendSuggestion,
  suggestions = [],
  suggestionsLoading = false,
  suggestionsError = false,
}) {
  const { t } = useTranslation();
  const bottomRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    bottomRef.current?.scrollIntoView({ behavior: prefersReducedMotion ? "auto" : "smooth", block: "end" });
  }, [messages, isPending, errorMessage, suggestions]);

  const isEmpty = messages.length === 0 && !isPending && !errorMessage;
  const lastMessage = messages[messages.length - 1];
  const showFollowUps = !isEmpty && !isPending && lastMessage?.role === "assistant" && (suggestions.length > 0 || suggestionsError);

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label={t("chat.messagesLabel")}
      className="message-list flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6 sm:py-6"
    >
      {isEmpty ? (
        <div className="message-empty-state my-auto mx-auto w-full max-w-lg px-2 py-8 text-center sm:px-6 sm:py-10">
          <div aria-hidden="true" className="welcome-icon mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full text-primary">
            <LuUtensilsCrossed className="h-7 w-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-text-heading sm:text-3xl">
            {t("chat.welcomeTitle")}
          </h2>
          <p className="mx-auto mt-3 max-w-md text-body leading-description text-text-muted sm:mt-4">
            {t("chat.welcomeDescription")}
          </p>
          <div className="mt-7 sm:mt-8">
            <SuggestionChips
              suggestions={suggestions}
              onSend={onSendSuggestion}
              isPending={isPending}
              loading={suggestionsLoading}
              error={suggestionsError}
              label={t("chat.suggestedQuestions")}
            />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-5 sm:gap-6">
          {messages.map((msg) =>
            msg.role === "assistant" ? (
              <AssistantMessage
                key={msg.id}
                content={msg.content}
                language={msg.language}
                images={msg.images}
                referencedDishes={msg.referencedDishes}
                imageRequested={msg.imageRequested}
                actions={msg.actions}
              />
            ) : (
              <UserMessage key={msg.id} content={msg.content} isFailed={msg.status === "error"} />
            ),
          )}

          {isPending && (!lastMessage || lastMessage.role !== "assistant" || !(typeof lastMessage.content === "string" && lastMessage.content.trim())) ? <TypingIndicator /> : null}

          {errorMessage && !isPending ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger/25 bg-danger-tint px-4 py-3 text-sm-plus text-danger"
            >
              <div className="flex min-w-0 items-start gap-2.5 text-start">
                <LuCircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="min-w-0 break-words">{errorMessage}</span>
              </div>
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3 py-1.5 text-sm-plus font-semibold text-text-heading hover:border-border-strong hover:bg-surface-hover cursor-pointer"
                >
                  <LuRefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t("chat.retry")}</span>
                </button>
              ) : null}
            </div>
          ) : null}

          {showFollowUps ? (
            <div className="ms-10 max-w-[88%] sm:ms-11 sm:max-w-[78%]">
              <SuggestionChips
                suggestions={suggestions.slice(0, 3)}
                onSend={onSendSuggestion}
                isPending={isPending}
                error={suggestionsError}
                label={t("chat.followUpLabel")}
              />
            </div>
          ) : null}
        </div>
      )}
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}

export default MessageList;
