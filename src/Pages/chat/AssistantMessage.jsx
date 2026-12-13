import { useEffect, useRef, useState } from "react";
import { LuSparkles, LuX } from "react-icons/lu";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import MessageBubble from "./MessageBubble";

function AssistantImage({ src, alt, onPreview }) {
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex min-h-24 items-center justify-center rounded-control border border-border bg-surface-tint px-3 py-4 text-center text-xs-plus text-text-muted">
        {alt ? `Image of ${alt} is unavailable.` : "Image unavailable."}
      </div>
    );
  }

  return (
    <button
      type="button"
      className="assistant-image-button group"
      onClick={onPreview}
      aria-label={`View ${alt || "menu item"} image larger`}
    >
      <img
        src={src}
        alt={alt || "Menu item"}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
        className="message-image block h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.025]"
      />
      <span className="assistant-image-hint" aria-hidden="true">View image</span>
    </button>
  );
}

function AssistantImagePreview({ image, onClose }) {
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (image && dialog && !dialog.open) dialog.showModal();
    if (!image && dialog?.open) dialog.close();
  }, [image]);

  return (
    <dialog
      ref={dialogRef}
      className="assistant-image-dialog"
      aria-label="Expanded menu image"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {image ? (
        <figure className="assistant-image-preview">
          <button
            type="button"
            className="assistant-image-close"
            onClick={() => dialogRef.current?.close()}
            aria-label="Close image preview"
            autoFocus
          >
            <LuX aria-hidden="true" />
          </button>
          <img src={image.src} alt={image.alt || "Menu item"} />
          {image.alt ? <figcaption>{image.alt}</figcaption> : null}
        </figure>
      ) : null}
    </dialog>
  );
}

/**
 * Displays an AI assistant reply bubble with backend-supplied language metadata
 * and any food images returned for the same message.
 */
function AssistantMessage({ content, language, images }) {
  const direction =
    language?.toLowerCase().startsWith("ar") ? "rtl" : language ? "ltr" : "auto";
  const [previewImage, setPreviewImage] = useState(null);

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
        className="assistant-mark mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-primary"
      >
        <LuSparkles className="h-4 w-4" />
      </span>
      <MessageBubble
        variant="assistant"
        dir={direction}
        lang={language || undefined}
      >
        <div className="assistant-markdown">
          <ReactMarkdown
            remarkPlugins={[remarkGfm]}
            components={{
              h1: ({ node, ...props }) => <h1 dir="auto" {...props} />,
              h2: ({ node, ...props }) => <h2 dir="auto" {...props} />,
              h3: ({ node, ...props }) => <h3 dir="auto" {...props} />,
              h4: ({ node, ...props }) => <h4 dir="auto" {...props} />,
              h5: ({ node, ...props }) => <h5 dir="auto" {...props} />,
              h6: ({ node, ...props }) => <h6 dir="auto" {...props} />,
              p: ({ node, ...props }) => <p dir="auto" {...props} />,
              li: ({ node, ...props }) => <li dir="auto" {...props} />,
              blockquote: ({ node, ...props }) => <blockquote dir="auto" {...props} />,
              img: () => null,
              a: ({ node, children, ...props }) => (
                <a {...props} target="_blank" rel="noreferrer noopener">
                  {children}
                </a>
              ),
              table: ({ node, children, ...props }) => (
                <div className="assistant-table-wrap" role="region" aria-label="Response table" tabIndex={0}>
                  <table {...props}>{children}</table>
                </div>
              ),
            }}
          >
            {typeof content === "string" ? content : ""}
          </ReactMarkdown>
        </div>
        {safeImages.length > 0 ? (
          <div
            className={`assistant-image-gallery mt-4${safeImages.length === 1 ? " assistant-image-gallery-single" : ""}`}
          >
            {safeImages.map((image, index) => (
              <AssistantImage
                key={`${image.url}-${index}`}
                src={image.url}
                alt={image.alt}
                onPreview={() => setPreviewImage({ src: image.url, alt: image.alt })}
              />
            ))}
          </div>
        ) : null}
      </MessageBubble>
      <AssistantImagePreview
        image={previewImage}
        onClose={() => setPreviewImage(null)}
      />
    </div>
  );
}

export default AssistantMessage;
