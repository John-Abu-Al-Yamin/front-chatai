import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import {
  LuCircleAlert,
  LuRefreshCw,
  LuSparkles,
  LuUtensilsCrossed,
} from "react-icons/lu";
import { useMenu } from "../../hooks/useMenu";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const CATEGORY_ORDER = [
  "starters",
  "salads",
  "chicken",
  "meat",
  "seafood",
  "pasta",
  "desserts",
  "drinks",
];

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function toText(value) {
  if (typeof value === "string") {
    const trimmed = value.trim();
    return trimmed || null;
  }
  if (typeof value === "number" && Number.isFinite(value)) return String(value);
  return null;
}

function pickImage(item) {
  if (Array.isArray(item?.images) && item.images.length > 0) {
    const first = item.images.find((img) => {
      if (typeof img === "string") return img.trim();
      return img && typeof img.url === "string" && img.url.trim();
    });
    if (typeof first === "string") return first;
    if (first && typeof first.url === "string") return first.url;
  }
  if (typeof item?.imageUrl === "string" && item.imageUrl.trim()) return item.imageUrl;
  return null;
}

function normalizeList(value) {
  if (!value) return [];
  const items = Array.isArray(value) ? value : [value];
  return items
    .map((entry) => {
      if (typeof entry === "string" || typeof entry === "number") return toText(entry);
      if (entry && typeof entry === "object") {
        return (
          toText(entry.name) ||
          toText(entry.label) ||
          toText(entry.value) ||
          toText(entry.title)
        );
      }
      return null;
    })
    .filter(Boolean);
}

function collectAllergens(allergens) {
  if (!allergens) return { contains: [], mayContain: [], verified: false };
  if (Array.isArray(allergens)) {
    return { contains: normalizeList(allergens), mayContain: [], verified: false };
  }
  if (typeof allergens !== "object") {
    return { contains: normalizeList(allergens), mayContain: [], verified: false };
  }
  const contains = normalizeList(allergens.contains);
  const mayContain = normalizeList(allergens.mayContain);
  return { contains, mayContain, verified: Boolean(allergens.verified) };
}

function formatPreparation(preparation, t) {
  const text = toText(preparation);
  if (text) return text;
  if (!preparation || typeof preparation !== "object" || Array.isArray(preparation)) return null;

  const method = toText(preparation.method);
  const sauce = toText(preparation.sauce);
  const cookingStyle = toText(preparation.cookingStyle);
  const parts = [
    method ? `${t("menu.prep.method", { defaultValue: "Method" })}: ${method}` : null,
    sauce ? `${t("menu.prep.sauce", { defaultValue: "Sauce" })}: ${sauce}` : null,
    cookingStyle ? `${t("menu.prep.cookingStyle", { defaultValue: "Style" })}: ${cookingStyle}` : null,
  ].filter(Boolean);

  if (parts.length > 0) return parts.join(" • ");

  // Backward/forward-safe fallback: render only primitive string/number values.
  const fallback = Object.values(preparation).map(toText).filter(Boolean);
  return fallback.length > 0 ? fallback.join(" • ") : null;
}

function Menu() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useMenu();
  const [activeCategory, setActiveCategory] = useState("all");

  const items = Array.isArray(data?.data) ? data.data : [];

  const categories = useMemo(() => {
    const available = new Set(items.map((item) => item.category).filter(Boolean));
    return CATEGORY_ORDER.filter((category) => available.has(category));
  }, [items]);

  const visibleItems = useMemo(
    () =>
      activeCategory === "all"
        ? items
        : items.filter((item) => item.category === activeCategory),
    [items, activeCategory],
  );

  const priceFormatter = useMemo(
    () =>
      new Intl.NumberFormat(i18n.language, {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0,
      }),
    [i18n.language],
  );

  const getItemName = (item) => {
    const fallback = toText(item?.name) || "";
    const key = slugify(fallback);
    return key ? t(`menu.items.${key}.name`, { defaultValue: fallback }) : fallback;
  };

  const getItemDescription = (item) => {
    const raw = toText(item?.description) || "";
    if (!raw) return "";
    const key = slugify(toText(item?.name));
    return key ? t(`menu.items.${key}.description`, { defaultValue: raw }) : raw;
  };

  const categoryLabel = (category) => {
    const value = toText(category);
    return value ? t(`menu.categories.${value}`, { defaultValue: value }) : "";
  };

  const courseLabel = (course) => {
    const value = toText(course);
    return value ? t(`menu.course.${value}`, { defaultValue: value }) : "";
  };

  const formatPrice = (item) => {
    if (typeof item?.price !== "number" || Number.isNaN(item.price)) return null;
    if (item.currency && typeof item.currency === "string" && item.currency !== "EGP") {
      try {
        return new Intl.NumberFormat(i18n.language, {
          style: "currency",
          currency: item.currency,
          maximumFractionDigits: 0,
        }).format(item.price);
      } catch {
        return `${item.price} ${item.currency}`;
      }
    }
    return priceFormatter.format(item.price);
  };

  return (
    <div className="bg-athena-cream">
      <main className="mx-auto min-h-dvh w-full max-w-7xl overflow-x-clip px-4 text-text-body sm:px-6 lg:px-8">
        <Navbar />

        <section className="py-12 sm:py-16 md:py-20" aria-labelledby="menu-title">
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-athena-gold">
              {t("menu.eyebrow")}
            </p>
            <h1 id="menu-title" className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              {t("menu.title")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm/6 text-text-muted sm:text-base/7">
              {t("menu.subtitle")}
            </p>
          </div>

          {categories.length > 0 ? (
            <div role="group" aria-label={t("menu.title")} className="mt-8 flex flex-wrap justify-center gap-2 sm:mt-10 sm:gap-2.5">
              {["all", ...categories].map((category) => {
                const isActive = activeCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setActiveCategory(category)}
                    aria-pressed={isActive}
                    className={`inline-flex min-h-10 items-center justify-center rounded-pill px-4 text-xs font-semibold tracking-wide transition-colors cursor-pointer ${
                      isActive
                        ? "bg-gradient-primary text-text-on-primary shadow-floating"
                        : "border border-border-strong bg-surface text-text-heading hover:border-athena-gold hover:bg-surface-hover"
                    }`}
                  >
                    {category === "all" ? t("menu.all") : categoryLabel(category)}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="mt-10 sm:mt-12">
            {isLoading ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <span className="size-8 animate-spin rounded-full border-2 border-border-strong border-t-athena-gold motion-reduce:animate-none" aria-hidden="true" />
                <p className="text-sm text-text-muted">{t("menu.loading")}</p>
              </div>
            ) : isError ? (
              <div role="alert" className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-card border border-danger/25 bg-danger-tint px-5 py-8 text-center">
                <LuCircleAlert className="size-5 text-danger" aria-hidden="true" />
                <p className="text-sm-plus text-danger">{t("menu.error")}</p>
                <button
                  type="button"
                  onClick={() => refetch()}
                  className="inline-flex items-center gap-2 rounded-control border border-border bg-surface px-4 py-2 text-sm-plus font-semibold text-text-heading hover:border-border-strong hover:bg-surface-hover cursor-pointer"
                >
                  <LuRefreshCw className="size-4" aria-hidden="true" />
                  {t("menu.retry")}
                </button>
              </div>
            ) : visibleItems.length === 0 ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <span className="flex size-14 items-center justify-center rounded-full bg-surface-tint text-primary" aria-hidden="true">
                  <LuUtensilsCrossed className="size-6" />
                </span>
                <p className="text-sm text-text-muted">{t("menu.empty")}</p>
              </div>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {visibleItems.map((item) => {
                  const name = getItemName(item);
                  const description = getItemDescription(item);
                  const image = pickImage(item);
                  const price = formatPrice(item);
                  const allergens = collectAllergens(item.allergens);
                  const showContains = allergens.verified && allergens.contains.length > 0;
                  const showMayContain = allergens.verified && allergens.mayContain.length > 0;
                  const showUnverifiedNote = (allergens.contains.length > 0 || allergens.mayContain.length > 0) && !allergens.verified;
                  const characteristics = normalizeList(item.characteristics);
                  const dietary = normalizeList(item.dietary);
                  const preparation = formatPreparation(item.preparation, t);

                  return (
                    <li key={item._id || item.name} className="min-w-0">
                      <article className="surface-elevated flex h-full flex-col overflow-hidden">
                        <div className="relative aspect-4/3 overflow-hidden bg-surface-tint">
                          {image ? (
                            <img className="block size-full object-cover" src={image} alt={name} loading="lazy" decoding="async" />
                          ) : (
                            <div className="flex size-full items-center justify-center text-athena-gold" aria-hidden="true">
                              <LuUtensilsCrossed className="size-8" />
                            </div>
                          )}
                          {item.category ? (
                            <span className="absolute start-3 top-3 rounded-pill bg-surface/92 px-2.5 py-1 text-2xs font-semibold uppercase tracking-widest text-primary shadow-[0_2px_8px_rgba(23,56,76,0.12)]">
                              {categoryLabel(item.category)}
                            </span>
                          ) : null}
                          {item.available === false ? (
                            <span className="absolute end-3 top-3 rounded-pill bg-danger-tint px-2.5 py-1 text-2xs font-semibold text-danger">
                              {t("menu.unavailable")}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h2 className="font-heading text-card-title font-semibold leading-snug text-text-heading">
                                {name}
                              </h2>
                              {toText(item.course) ? (
                                <p className="mt-1 text-2xs font-medium uppercase tracking-widest text-text-subtle">
                                  {courseLabel(item.course)}
                                </p>
                              ) : null}
                            </div>
                            {price ? (
                              <span className="shrink-0 font-heading text-base font-semibold tracking-tight text-athena-gold">
                                {price}
                              </span>
                            ) : null}
                          </div>

                          {description ? <p className="text-sm/6 text-text-muted">{description}</p> : null}

                          {preparation ? (
                            <p className="text-xs-plus leading-description text-text-muted">
                              <span className="font-semibold text-text-body">{t("menu.preparation")}:</span> {preparation}
                            </p>
                          ) : null}

                          {dietary.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5" aria-label={t("menu.dietaryLabel")}>
                              {dietary.map((tag) => (
                                <span key={tag} className="inline-flex items-center rounded-pill bg-success-tint px-2.5 py-1 text-2xs font-semibold text-success">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          ) : null}

                          {characteristics.length > 0 ? (
                            <p className="text-xs-plus text-text-muted">
                              <span className="font-semibold text-text-body">{t("menu.characteristics")}:</span> {characteristics.join(", ")}
                            </p>
                          ) : null}

                          {showContains ? (
                            <p className="text-xs-plus text-text-muted">
                              <span className="font-semibold text-text-body">{t("menu.allergensContains")}:</span> {allergens.contains.join(", ")}
                            </p>
                          ) : null}
                          {showMayContain ? (
                            <p className="text-xs-plus text-text-muted">
                              <span className="font-semibold text-text-body">{t("menu.allergensMayContain")}:</span> {allergens.mayContain.join(", ")}
                            </p>
                          ) : null}
                          {showUnverifiedNote ? (
                            <p className="text-2xs text-text-subtle">{t("menu.allergensUnverified")}</p>
                          ) : null}

                          <div className="mt-auto flex flex-col items-start gap-2.5 pt-1">
                            {toText(item.size) ? (
                              <span className="inline-flex w-fit items-center rounded-pill bg-primary-tint px-2.5 py-1 text-2xs font-semibold uppercase tracking-widest text-primary">
                                {t(`menu.sizes.${toText(item.size)}`, { defaultValue: toText(item.size) })}
                              </span>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => {
                                const dishId = item._id || item.name;
                                navigate(`/Chat?dishId=${encodeURIComponent(String(dishId))}`);
                              }}
                              className="inline-flex w-full items-center justify-center gap-2 rounded-control border border-border-strong bg-surface px-3.5 py-2.5 text-sm-plus font-semibold text-text-heading transition-colors duration-200 hover:border-athena-gold hover:bg-surface-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-athena-gold/50 cursor-pointer"
                            >
                              <LuSparkles className="size-4 shrink-0 text-primary" aria-hidden="true" />
                              <span>{t("menu.askAi")}</span>
                            </button>
                          </div>
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        <Footer />
      </main>
    </div>
  );
}

export default Menu;
