/**
 * Shared visual container for assistant and user chat bubbles.
 */
function MessageBubble({
  variant = "assistant",
  dir = "auto",
  lang,
  children,
  className = "",
}) {
  const isUser = variant === "user";

  const bubbleClasses = isUser
    ? "message-bubble-user bg-gradient-primary text-text-on-primary rounded-bubble shadow-floating"
    : "message-bubble-assistant text-text-body";

  return (
    <div
      className={`message-enter min-w-0 max-w-[88%] px-bubble-x py-bubble-y text-body leading-description sm:max-w-[78%] ${bubbleClasses} ${className}`.trim()}
    >
      <div
        dir={dir}
        lang={lang}
        className="message-content text-start break-words whitespace-pre-wrap"
      >
        {children}
      </div>
    </div>
  );
}

export default MessageBubble;
