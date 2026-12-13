/**
 * Shared visual container for assistant and user chat bubbles.
 */
function MessageBubble({
  variant = "assistant",
  dir = "auto",
  lang,
  children,
}) {
  const isUser = variant === "user";

  const bubbleClasses = isUser
    ? "bg-gradient-primary text-text-on-primary rounded-bubble shadow-floating"
    : "bg-surface border border-border rounded-bubble rounded-ss-md shadow-card text-text-body";

  return (
    <div
      className={`max-w-[85%] sm:max-w-[78%] min-w-0 px-bubble-x py-bubble-y text-body leading-description ${bubbleClasses}`}
    >
      <div
        dir={dir}
        lang={lang}
        className="text-start break-words whitespace-pre-wrap"
      >
        {children}
      </div>
    </div>
  );
}

export default MessageBubble;
