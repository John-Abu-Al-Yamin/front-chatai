import { useState } from "react";
import { useTranslation } from "react-i18next";
import { LuImage } from "react-icons/lu";
import DishImageGallery from "./DishImageGallery";

function DishCard({ dish }) {
  const { t } = useTranslation();
  const [showPhoto, setShowPhoto] = useState(false);
  if (!dish) return null;
  const images = Array.isArray(dish.images) ? dish.images : [];
  if (!images.length) return null;

  return (
    <article className="assistant-dish-card">
      <div className="flex items-center justify-between gap-3">
        {dish.name ? <p className="assistant-dish-gallery-title">{dish.name}</p> : <span />}
        <button
          type="button"
          onClick={() => setShowPhoto((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3 py-1.5 text-xs-plus font-semibold text-primary hover:border-border-strong hover:bg-surface-hover cursor-pointer"
          aria-expanded={showPhoto}
        >
          <LuImage className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showPhoto ? t("chat.image.hidePhoto", { defaultValue: "Hide photo" }) : t("chat.image.viewPhoto", { defaultValue: "View photo" })}</span>
        </button>
      </div>
      {showPhoto ? (
        <div className="mt-2">
          <DishImageGallery dishName={dish.name} images={images} showTitle={false} />
        </div>
      ) : null}
    </article>
  );
}

export default DishCard;
