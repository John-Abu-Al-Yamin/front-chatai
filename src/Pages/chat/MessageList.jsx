import { useEffect, useRef } from "react";
import { LuCircleAlert, LuRefreshCw, LuUtensilsCrossed } from "react-icons/lu";
import AssistantMessage from "./AssistantMessage";
import TypingIndicator from "./TypingIndicator";
import UserMessage from "./UserMessage";

/**
 * Chronological scrollable message list with empty state, typing indicator, and error retry.
 */
function MessageList({
  messages = [],
  isPending = false,
  errorMessage = null,
  onRetry,
}) {
  const bottomRef = useRef(null);

  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

    bottomRef.current?.scrollIntoView({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      block: "end",
    });
  }, [messages, isPending, errorMessage]);

  const isEmpty = messages.length === 0 && !isPending && !errorMessage;

  return (
    <div
      role="log"
      aria-live="polite"
      aria-label="Conversation messages"
      className="flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6 sm:py-6"
    >
      {isEmpty ? (
        <div className="my-auto mx-auto w-full max-w-md surface-elevated p-6 text-center sm:p-8">
          <div
            aria-hidden="true"
            className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-card border border-border bg-primary-tint text-primary"
          >
            <LuUtensilsCrossed className="h-6 w-6" />
          </div>
          <h2 className="font-heading text-heading font-bold text-text-heading">
            Welcome!
          </h2>
          <p className="mt-2 text-body leading-description text-text-muted">
            Ask me anything about our menu — dishes, ingredients, prices,
            preparation details, or dietary options in English, Arabic, or
            German.
          </p>
        </div>
      ) : (
        <div className="flex flex-col gap-card-gap">
          {messages.map((msg) =>
            msg.role === "assistant" ? (
              <AssistantMessage
                key={msg.id}
                content={msg.content}
                language={msg.language}
                images={msg.images}
              />
            ) : (
              <UserMessage
                key={msg.id}
                content={msg.content}
                isFailed={msg.status === "error"}
              />
            ),
          )}

          {isPending ? <TypingIndicator /> : null}

          {errorMessage && !isPending ? (
            <div
              role="alert"
              className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-danger/25 bg-danger-tint px-4 py-3 text-sm-plus text-danger"
            >
              <div className="flex min-w-0 items-start gap-2.5 text-start">
                <LuCircleAlert
                  className="mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                <span className="min-w-0 break-words">{errorMessage}</span>
              </div>
              {onRetry ? (
                <button
                  type="button"
                  onClick={onRetry}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3 py-1.5 text-sm-plus font-semibold text-text-heading hover:border-border-strong hover:bg-surface-hover cursor-pointer"
                >
                  <LuRefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Retry</span>
                </button>
              ) : null}
            </div>
          ) : null}
        </div>
      )}
      <div ref={bottomRef} aria-hidden="true" />
    </div>
  );
}

export default MessageList;
