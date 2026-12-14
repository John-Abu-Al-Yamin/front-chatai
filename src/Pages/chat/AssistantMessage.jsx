import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import { LuSparkles } from "react-icons/lu";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getLanguageDirection } from "../../i18n";
import MessageBubble from "./MessageBubble";
import DishImageGallery from "./DishImageGallery";
import DishCard from "./DishCard";

function groupDishImages(images = []) {
  const groups = [];
  const byKey = new Map();

  images.forEach((image) => {
    if (!image || typeof image.url !== "string" || !image.url.trim()) return;
    const key = image.dishId || image.alt || image.url;
    let group = byKey.get(key);
    if (!group) {
      group = { key, name: image.alt || "", images: [], seen: new Set() };
      byKey.set(key, group);
      groups.push(group);
    }
    if (group.seen.has(image.url)) return;
    group.seen.add(image.url);
    group.images.push({ url: image.url, alt: image.alt || group.name });
  });

  return groups;
}

function AssistantMessage({ content, language, images, referencedDishes = [], imageRequested = false }) {
  const { t } = useTranslation();
  const lang = typeof language === "string" && language ? language.split("-")[0].toLowerCase() : null;
  const direction = lang ? getLanguageDirection(lang) : "auto";

  const dishGroups = useMemo(() => groupDishImages(Array.isArray(images) ? images : []), [images]);
  const photoCards = useMemo(() => {
    const list = Array.isArray(referencedDishes) ? referencedDishes : [];
    const seen = new Set();
    return list.filter((d) => {
      const key = d?.id || d?.name;
      if (!key || seen.has(key)) return false;
      const hasImages = Array.isArray(d?.images) && d.images.some((img) => img && typeof img.url === "string" && img.url.trim());
      if (!hasImages) return false;
      seen.add(key);
      return true;
    });
  }, [referencedDishes]);

  return (
    <div className="flex items-start gap-2.5 self-start w-full">
      <span aria-hidden="true" className="assistant-mark mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-control text-primary">
        <LuSparkles className="h-4 w-4" />
      </span>
      <MessageBubble variant="assistant" dir={direction} lang={lang || undefined}>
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
                <div className="assistant-table-wrap" role="region" aria-label={t("chat.image.responseTable")} tabIndex={0}>
                  <table {...props}>{children}</table>
                </div>
              ),
            }}
          >
            {typeof content === "string" ? content : ""}
          </ReactMarkdown>
        </div>
        {dishGroups.length > 0 ? (
          <div className="assistant-dish-cards mt-4">
            {dishGroups.map((group) => (
              <DishImageGallery key={group.key} dishName={group.name} images={group.images} />
            ))}
          </div>
        ) : !imageRequested && photoCards.length > 0 ? (
          <div className="assistant-dish-cards mt-4">
            {photoCards.map((dish) => (
              <DishCard key={dish.id || dish.name} dish={dish} />
            ))}
          </div>
        ) : null}
      </MessageBubble>
    </div>
  );
}

export default AssistantMessage;
