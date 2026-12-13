import { useState } from "react";
import { LuSparkles } from "react-icons/lu";
import MessageBubble from "./MessageBubble";

function AssistantImage({ src, alt }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex min-h-24 items-center justify-center rounded-control border border-border bg-surface-tint px-3 py-4 text-center text-xs-plus text-text-muted">
        {alt ? `Image of ${alt} is unavailable.` : "Image unavailable."}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "Menu item"}
      loading="lazy"
      decoding="async"
      onError={() => setHasError(true)}
      className="block h-auto max-h-[360px] w-full rounded-control border border-border bg-surface-tint object-contain"
    />
  );
}

/**
 * Displays an AI assistant reply bubble with backend-supplied language metadata
 * and any food images returned for the same message.
 */
function AssistantMessage({ content, language, images }) {
  const direction =
    language === "ar" ? "rtl" : language ? "ltr" : "auto";

  const safeImages = Array.isArray(images)
    ? images.filter(
        (image) =>
          image && typeof image.url === "string" && image.url.trim() !== "",
      )
    : [];

  return (
    <div className="flex items-start gap-2.5 self-start w-full">
      <span
        aria-hidden="true"
        className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control border border-border bg-primary-tint text-primary"
      >
        <LuSparkles className="h-4 w-4" />
      </span>
      <MessageBubble
        variant="assistant"
        dir={direction}
        lang={language || undefined}
      >
        {content}
        {safeImages.length > 0 ? (
          <div
            className={
              safeImages.length > 1
                ? "mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2"
                : "mt-3"
            }
          >
            {safeImages.map((image, index) => (
              <AssistantImage
                key={`${image.url}-${index}`}
                src={image.url}
                alt={image.alt}
              />
            ))}
          </div>
        ) : null}
      </MessageBubble>
    </div>
  );
}

export default AssistantMessage;
