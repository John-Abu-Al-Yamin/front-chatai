import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuCircleAlert,
  LuRefreshCw,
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
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function Menu() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, refetch } = useMenu();
  const [activeCategory, setActiveCategory] = useState("all");

  const items = Array.isArray(data?.data) ? data.data : [];

  const categories = useMemo(() => {
    const available = new Set(items.map((item) => item.category));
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

  const getItemName = (item) =>
    t(`menu.items.${slugify(item.name)}.name`, { defaultValue: item.name });

  const getItemDescription = (item) =>
    t(`menu.items.${slugify(item.name)}.description`, {
      defaultValue: item.description,
    });

  const categoryLabel = (category) =>
    t(`menu.categories.${category}`, { defaultValue: category });

  return (
    <div className="bg-athena-cream">
      <main className="mx-auto min-h-dvh w-full max-w-7xl overflow-x-clip px-4 text-text-body sm:px-6 lg:px-8">
        <Navbar />

        <section
          className="py-12 sm:py-16 md:py-20"
          aria-labelledby="menu-title"
        >
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-athena-gold">
              {t("menu.eyebrow")}
            </p>
            <h1
              id="menu-title"
              className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight sm:text-5xl"
            >
              {t("menu.title")}
            </h1>
            <p className="mx-auto mt-4 max-w-xl text-sm/6 text-text-muted sm:text-base/7">
              {t("menu.subtitle")}
            </p>
          </div>

          {categories.length > 0 ? (
            <div
              role="group"
              aria-label={t("menu.title")}
              className="mt-8 flex flex-wrap justify-center gap-2 sm:mt-10 sm:gap-2.5"
            >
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
                    {category === "all"
                      ? t("menu.all")
                      : categoryLabel(category)}
                  </button>
                );
              })}
            </div>
          ) : null}

          <div className="mt-10 sm:mt-12">
            {isLoading ? (
              <div className="flex flex-col items-center gap-3 py-16 text-center">
                <span
                  className="size-8 animate-spin rounded-full border-2 border-border-strong border-t-athena-gold motion-reduce:animate-none"
                  aria-hidden="true"
                />
                <p className="text-sm text-text-muted">{t("menu.loading")}</p>
              </div>
            ) : isError ? (
              <div
                role="alert"
                className="mx-auto flex max-w-lg flex-col items-center gap-4 rounded-card border border-danger/25 bg-danger-tint px-5 py-8 text-center"
              >
                <LuCircleAlert
                  className="size-5 text-danger"
                  aria-hidden="true"
                />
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
                <span
                  className="flex size-14 items-center justify-center rounded-full bg-surface-tint text-primary"
                  aria-hidden="true"
                >
                  <LuUtensilsCrossed className="size-6" />
                </span>
                <p className="text-sm text-text-muted">{t("menu.empty")}</p>
              </div>
            ) : (
              <ul className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {visibleItems.map((item) => {
                  const name = getItemName(item);

                  return (
                    <li key={item._id || item.name} className="min-w-0">
                      <article className="surface-elevated flex h-full flex-col overflow-hidden">
                        <div className="relative aspect-4/3 overflow-hidden bg-surface-tint">
                          {item.imageUrl ? (
                            <img
                              className="block size-full object-cover"
                              src={item.imageUrl}
                              alt={name}
                              loading="lazy"
                              decoding="async"
                            />
                          ) : (
                            <div
                              className="flex size-full items-center justify-center text-athena-gold"
                              aria-hidden="true"
                            >
                              <LuUtensilsCrossed className="size-8" />
                            </div>
                          )}
                          <span className="absolute start-3 top-3 rounded-pill bg-surface/92 px-2.5 py-1 text-2xs font-semibold uppercase tracking-widest text-primary shadow-[0_2px_8px_rgba(23,56,76,0.12)]">
                            {categoryLabel(item.category)}
                          </span>
                          {item.available === false ? (
                            <span className="absolute end-3 top-3 rounded-pill bg-danger-tint px-2.5 py-1 text-2xs font-semibold text-danger">
                              {t("menu.unavailable")}
                            </span>
                          ) : null}
                        </div>

                        <div className="flex flex-1 flex-col gap-3 p-4 sm:p-5">
                          <div className="flex items-start justify-between gap-3">
                            <h2 className="font-heading text-card-title font-semibold leading-snug text-text-heading">
                              {name}
                            </h2>
                            <span className="shrink-0 font-heading text-base font-semibold tracking-tight text-athena-gold">
                              {priceFormatter.format(item.price)}
                            </span>
                          </div>

                          <p className="text-sm/6 text-text-muted">
                            {getItemDescription(item)}
                          </p>

                          {item.size ? (
                            <span className="mt-auto inline-flex w-fit items-center rounded-pill bg-primary-tint px-2.5 py-1 text-2xs font-semibold uppercase tracking-widest text-primary">
                              {t(`menu.sizes.${item.size}`, {
                                defaultValue: item.size,
                              })}
                            </span>
                          ) : null}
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
