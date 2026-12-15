import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuChevronLeft, LuChevronRight, LuCircleAlert, LuLoaderCircle, LuMessageSquareHeart, LuStar } from "react-icons/lu";
import { Autoplay, Navigation, Pagination } from "swiper/modules";
import { Swiper, SwiperSlide } from "swiper/react";
import "swiper/css";
import "swiper/css/pagination";
import { useReviews } from "../hooks/useFeedback";

function formatDate(value, locale) {
  const date = value ? new Date(value) : null;
  if (!date || Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(locale || "en", {
      year: "numeric",
      month: "short",
      day: "numeric",
    }).format(date);
  } catch {
    return date.toLocaleDateString();
  }
}

function StarRating({ value = 0, label }) {
  return (
    <div className="inline-flex items-center gap-1" role="img" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        return (
          <LuStar
            key={star}
            className={`size-4 ${filled ? "fill-athena-gold text-athena-gold" : "fill-transparent text-border-strong"}`}
            aria-hidden="true"
          />
        );
      })}
    </div>
  );
}

function ReviewsSection() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError } = useReviews();
  const [swiperInstance, setSwiperInstance] = useState(null);
  const prevRef = useRef(null);
  const nextRef = useRef(null);

  const reviews = Array.isArray(data?.data) ? data.data : [];

  const averageRating = reviews.length
    ? reviews.reduce((sum, r) => sum + (Number(r.rating) || 0), 0) / reviews.length
    : 0;

  useEffect(() => {
    if (!swiperInstance || !prevRef.current || !nextRef.current) return;
    swiperInstance.params.navigation.prevEl = prevRef.current;
    swiperInstance.params.navigation.nextEl = nextRef.current;
    swiperInstance.navigation.init();
    swiperInstance.navigation.update();
  }, [swiperInstance, reviews.length]);

  const navButtonClass =
    "reviews-nav-btn absolute top-[calc(50%-1.75rem)] z-10 inline-flex size-10 -translate-y-1/2 items-center justify-center rounded-full border border-border-strong/80 bg-surface/95 text-primary shadow-[0_6px_18px_rgba(34,76,101,0.10)] backdrop-blur-sm transition-all duration-300 ease-out hover:scale-[1.04] hover:border-primary hover:bg-primary hover:text-white hover:shadow-[0_10px_24px_rgba(34,76,101,0.18)] active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus disabled:pointer-events-none disabled:opacity-35 sm:size-11";

  return (
    <section
      className="relative w-full overflow-hidden border-y border-border/70 bg-surface-tint/50 py-16 sm:py-20 md:py-24"
      aria-labelledby="reviews-title"
    >
      <div className="pointer-events-none absolute inset-x-0 top-0 h-40 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(39,104,139,0.10),transparent_75%)]" aria-hidden="true" />
      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-athena-gold">
            {t("feedback.reviews.label")}
          </p>
          <h2
            id="reviews-title"
            className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight text-text-heading sm:text-5xl"
          >
            {t("reviewsSection.title", "What Our Guests Say")}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm/6 text-text-muted sm:text-base/7">
            {t("reviewsSection.subtitle", "Real stories from guests who shared a table with us.")}
          </p>

          {reviews.length > 0 ? (
            <div className="mt-5 inline-flex flex-wrap items-center justify-center gap-x-3 gap-y-1 rounded-pill border border-border bg-surface/80 px-4 py-2 shadow-sm backdrop-blur-sm">
              <span className="font-heading text-lg font-semibold text-text-heading">{averageRating.toFixed(1)}</span>
              <StarRating value={Math.round(averageRating)} label={t("feedback.reviews.averageLabel")} />
              <span className="text-xs text-text-muted">
                {reviews.length} {reviews.length === 1 ? t("feedback.reviews.countOne") : t("feedback.reviews.countMany")}
              </span>
            </div>
          ) : null}
        </div>

        <div className="mt-10 sm:mt-12">
          {isLoading ? (
            <div className="flex items-center justify-center gap-3 py-12 text-sm text-text-muted">
              <LuLoaderCircle className="size-5 animate-spin text-athena-gold" aria-hidden="true" />
              <span>{t("feedback.reviews.loading")}</span>
            </div>
          ) : isError ? (
            <div className="mx-auto flex max-w-md items-start gap-3 rounded-card border border-danger/20 bg-danger-tint px-5 py-4 text-sm text-danger">
              <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
              <span>{t("feedback.reviews.loadError")}</span>
            </div>
          ) : reviews.length === 0 ? (
            <div className="mx-auto max-w-md rounded-card border border-dashed border-border-strong bg-surface/70 px-6 py-10 text-center">
              <LuMessageSquareHeart className="mx-auto size-8 text-athena-gold" aria-hidden="true" />
              <p className="mt-3 text-sm font-medium text-text-heading">{t("feedback.reviews.emptyTitle")}</p>
              <p className="mt-1 text-sm text-text-muted">{t("feedback.reviews.emptyText")}</p>
            </div>
          ) : (
            <div className="reviews-swiper reviews-swiper--featured relative px-11 sm:px-14">
              <Swiper
                modules={[Autoplay, Pagination, Navigation]}
                spaceBetween={20}
                slidesPerView={1}
                loop={reviews.length > 1}
                speed={600}
                grabCursor
                autoplay={{ delay: 3500, disableOnInteraction: false, pauseOnMouseEnter: true }}
                pagination={{ clickable: true }}
                onSwiper={setSwiperInstance}
                onBeforeInit={(swiper) => {
                  swiper.params.navigation.prevEl = prevRef.current;
                  swiper.params.navigation.nextEl = nextRef.current;
                }}
                navigation={{ prevEl: prevRef.current, nextEl: nextRef.current }}
                breakpoints={{
                  0: { slidesPerView: 1, spaceBetween: 16 },
                  640: { slidesPerView: 1, spaceBetween: 16 },
                  768: { slidesPerView: 2, spaceBetween: 20 },
                  1280: { slidesPerView: 3, spaceBetween: 24 },
                }}
                className="!pb-14"
              >
                {reviews.map((review) => (
                  <SwiperSlide key={review._id || `${review.createdAt}-${review.rating}`} className="!h-auto">
                    <article className="flex h-full min-h-[210px] flex-col rounded-card border border-border bg-surface px-6 py-6 shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-card-hover">
                      <div className="flex items-start justify-between gap-3">
                        <StarRating value={Number(review.rating) || 0} label={`${review.rating} / 5`} />
                        <span className="inline-flex shrink-0 items-center rounded-pill bg-primary-tint px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.12em] text-primary">
                          {Number(review.rating) || 0}/5
                        </span>
                      </div>
                      <p className="mt-4 flex-1 text-sm/7 text-text-body whitespace-pre-wrap break-words">
                        “{review.message}”
                      </p>
                      <div className="mt-5 flex items-center justify-between gap-3 border-t border-border/70 pt-4">
                        <span className="font-heading text-sm font-medium text-text-heading">
                          {t("reviewsSection.guest", "Our Guest")}
                        </span>
                        <time className="text-2xs tracking-wide text-text-subtle" dateTime={review.createdAt || undefined}>
                          {formatDate(review.createdAt, i18n.language)}
                        </time>
                      </div>
                    </article>
                  </SwiperSlide>
                ))}
              </Swiper>

              <button
                ref={prevRef}
                type="button"
                aria-label={t("reviewsSection.prev", "Previous reviews")}
                className={`${navButtonClass} start-0`}
              >
                <LuChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
              </button>
              <button
                ref={nextRef}
                type="button"
                aria-label={t("reviewsSection.next", "Next reviews")}
                className={`${navButtonClass} end-0`}
              >
                <LuChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export default ReviewsSection;
