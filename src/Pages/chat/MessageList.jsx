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
  onSendSuggestion,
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
      className="message-list flex flex-1 flex-col overflow-y-auto px-4 py-5 sm:px-6 sm:py-6"
    >
      {isEmpty ? (
        <div className="message-empty-state my-auto mx-auto w-full max-w-lg px-2 py-8 text-center sm:px-6 sm:py-10">
          <div
            aria-hidden="true"
            className="welcome-icon mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full text-primary"
          >
            <LuUtensilsCrossed className="h-7 w-7" />
          </div>
          <h2 className="font-heading text-2xl font-bold tracking-tight text-text-heading sm:text-3xl">
            What would you like to discover?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-body leading-description text-text-muted sm:mt-4">
            Explore our menu, discover delicious dishes, check ingredients,
            prices, and dietary options. I&apos;m here to help!
          </p>
          <div
            role="group"
            aria-label="Suggested questions"
            className="mt-7 flex flex-wrap justify-center gap-2.5 sm:mt-8"
          >
            {[
              "Show me the pizza menu",
              "What are the vegetarian options?",
              "Which dishes are spicy?",
              "Show me the most popular dishes",
            ].map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => onSendSuggestion?.(prompt)}
                disabled={isPending || !onSendSuggestion}
                className="welcome-prompt-chip rounded-full px-4 py-2.5 text-sm-plus font-medium text-text-body disabled:cursor-not-allowed disabled:opacity-55"
              >
                {prompt}
              </button>
            ))}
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
