import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuChevronLeft, LuChevronRight, LuX } from "react-icons/lu";

function DishImage({ src, alt, onPreview }) {
  const { t } = useTranslation();
  const [hasError, setHasError] = useState(false);

  if (hasError) {
    return (
      <div className="flex min-h-24 items-center justify-center rounded-control border border-border bg-surface-tint px-3 py-4 text-center text-xs-plus text-text-muted">
        {alt ? t("chat.image.unavailableNamed", { name: alt }) : t("chat.image.unavailable")}
      </div>
    );
  }

  return (
    <button
      type="button"
      className="assistant-image-button group"
      onClick={onPreview}
      aria-label={t("chat.image.viewLarger", { name: alt || t("chat.image.menuItem") })}
    >
      <img
        src={src}
        alt={alt || t("chat.image.menuItem")}
        loading="lazy"
        decoding="async"
        onError={() => setHasError(true)}
        className="message-image block h-full w-full object-contain transition-transform duration-300 group-hover:scale-[1.025]"
      />
      <span className="assistant-image-hint" aria-hidden="true">
        {t("chat.image.view")}
      </span>
    </button>
  );
}

function ImageLightbox({ image, onClose, onPrev, onNext, hasNav }) {
  const { t } = useTranslation();
  const dialogRef = useRef(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (image && dialog && !dialog.open) dialog.showModal();
    if (!image && dialog?.open) dialog.close();
  }, [image]);

  useEffect(() => {
    if (!image) return;
    const onKey = (e) => {
      if (e.key === "ArrowLeft") onPrev?.();
      if (e.key === "ArrowRight") onNext?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [image, onPrev, onNext]);

  return (
    <dialog
      ref={dialogRef}
      className="assistant-image-dialog"
      aria-label={t("chat.image.expanded")}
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
            aria-label={t("chat.image.closePreview")}
            autoFocus
          >
            <LuX aria-hidden="true" />
          </button>
          {hasNav ? (
            <div className="assistant-image-nav">
              <button type="button" className="assistant-image-nav-btn" onClick={onPrev} aria-label="Previous image">
                <LuChevronLeft aria-hidden="true" />
              </button>
              <button type="button" className="assistant-image-nav-btn" onClick={onNext} aria-label="Next image">
                <LuChevronRight aria-hidden="true" />
              </button>
            </div>
          ) : null}
          <img src={image.src} alt={image.alt || t("chat.image.menuItem")} />
          {image.alt ? <figcaption>{image.alt}{image.counter ? ` (${image.counter})` : ""}</figcaption> : null}
        </figure>
      ) : null}
    </dialog>
  );
}

function DishImageGallery({ dishName, images = [] }) {
  const { t } = useTranslation();
  const trackRef = useRef(null);
  const [previewIndex, setPreviewIndex] = useState(-1);

  const safeImages = useMemo(
    () =>
      images.filter(
        (image) => image && typeof image.url === "string" && image.url.trim() !== "",
      ),
    [images],
  );

  if (!safeImages.length) return null;

  const scrollBy = (dir) => {
    const node = trackRef.current;
    if (!node) return;
    const amount = Math.max(node.clientWidth * 0.8, 220);
    node.scrollBy({ left: dir * amount, behavior: "smooth" });
  };

  const showNav = safeImages.length > 1;
  const previewImage =
    previewIndex >= 0
      ? {
          src: safeImages[previewIndex].url,
          alt: safeImages[previewIndex].alt || dishName,
          counter: showNav ? `${previewIndex + 1}/${safeImages.length}` : "",
        }
      : null;

  const movePreview = (delta) => {
    if (!showNav) return;
    setPreviewIndex((i) => (i + delta + safeImages.length) % safeImages.length);
  };

  return (
    <div className="assistant-dish-gallery">
      <div className="assistant-dish-gallery-header">
        {dishName ? <p className="assistant-dish-gallery-title">{dishName}</p> : null}
        {showNav ? (
          <div className="assistant-dish-gallery-controls">
            <button type="button" className="assistant-gallery-nav" onClick={() => scrollBy(-1)} aria-label={t("chat.image.previous", { defaultValue: "Previous image" })}>
              <LuChevronLeft aria-hidden="true" />
            </button>
            <span className="assistant-dish-gallery-count">{safeImages.length}</span>
            <button type="button" className="assistant-gallery-nav" onClick={() => scrollBy(1)} aria-label={t("chat.image.next", { defaultValue: "Next image" })}>
              <LuChevronRight aria-hidden="true" />
            </button>
          </div>
        ) : null}
      </div>

      <div
        ref={trackRef}
        className={`assistant-image-gallery ${safeImages.length === 1 ? "assistant-image-gallery-single" : "assistant-image-gallery-carousel"}`}
        aria-label={dishName ? `${dishName} images` : t("chat.image.menuItem")}
      >
        {safeImages.map((image, index) => (
          <div className="assistant-image-slide" key={`${image.url}-${index}`}>
            <DishImage
              src={image.url}
              alt={image.alt || dishName}
              onPreview={() => setPreviewIndex(index)}
            />
          </div>
        ))}
      </div>

      <ImageLightbox
        image={previewImage}
        onClose={() => setPreviewIndex(-1)}
        onPrev={() => movePreview(-1)}
        onNext={() => movePreview(1)}
        hasNav={showNav}
      />
    </div>
  );
}

export default DishImageGallery;
