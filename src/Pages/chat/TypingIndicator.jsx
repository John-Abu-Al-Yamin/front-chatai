import { LuSparkles } from "react-icons/lu";

/**
 * Subtle loading indicator shown while waiting for the assistant reply.
 */
function TypingIndicator() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="flex items-start gap-2.5 self-start w-full"
    >
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-primary-tint text-primary"
      >
        <LuSparkles className="h-4 w-4" />
      </span>
      <div className="inline-flex items-center gap-1.5 rounded-bubble rounded-ss-md border border-border bg-surface px-bubble-x py-bubble-y shadow-card text-text-muted">
        <span className="sr-only">Menu assistant is typing</span>
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-pill bg-primary-soft/65 motion-safe:animate-pulse"
        />
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-pill bg-primary-soft/65 motion-safe:animate-pulse [animation-delay:150ms]"
        />
        <span
          aria-hidden="true"
          className="h-2 w-2 rounded-pill bg-primary-soft/65 motion-safe:animate-pulse [animation-delay:300ms]"
        />
      </div>
    </div>
  );
}

export default TypingIndicator;
