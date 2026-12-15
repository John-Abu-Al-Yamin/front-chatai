import { useState } from "react";
import { useTranslation } from "react-i18next";
import {
  LuCircleAlert,
  LuLoaderCircle,
  LuSend,
  LuStar,
} from "react-icons/lu";
import { useCreateFeedback, useCreateReview } from "../hooks/useFeedback";

const MAX_REVIEW_LENGTH = 600;
const MAX_FEEDBACK_LENGTH = 1200;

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

function StarRating({ value = 0, onChange, interactive = false, size = "md", label }) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;
  const sizeClass = size === "lg" ? "size-7 sm:size-8" : "size-4";

  return (
    <div
      className="inline-flex items-center gap-1"
      role={interactive ? "radiogroup" : "img"}
      aria-label={label}
      onMouseLeave={() => interactive && setHovered(0)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= active;
        const commonClass = `${sizeClass} transition-all duration-200 ${
          filled ? "fill-athena-gold text-athena-gold" : "fill-transparent text-border-strong"
        }`;

        if (!interactive) {
          return <LuStar key={star} className={commonClass} aria-hidden="true" />;
        }

        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} / 5`}
            onMouseEnter={() => setHovered(star)}
            onFocus={() => setHovered(star)}
            onBlur={() => setHovered(0)}
            onClick={() => onChange?.(star)}
            className="rounded-md p-0.5 transition-transform duration-200 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus cursor-pointer"
          >
            <LuStar className={commonClass} aria-hidden="true" />
          </button>
        );
      })}
    </div>
  );
}

function FeedbackSection() {
  const { t } = useTranslation();
  const createReview = useCreateReview();
  const createFeedback = useCreateFeedback();

  const [rating, setRating] = useState(0);
  const [reviewMessage, setReviewMessage] = useState("");
  const [reviewTouched, setReviewTouched] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState("");

  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState("");
  const [feedbackType, setFeedbackType] = useState("feedback");
  const [feedbackTouched, setFeedbackTouched] = useState(false);
  const [feedbackSuccess, setFeedbackSuccess] = useState("");


  const reviewError =
    reviewTouched && rating < 1
      ? t("feedback.reviews.ratingRequired")
      : reviewTouched && !reviewMessage.trim()
        ? t("feedback.reviews.messageRequired")
        : reviewTouched && reviewMessage.trim().length > MAX_REVIEW_LENGTH
          ? t("feedback.reviews.messageTooLong", { max: MAX_REVIEW_LENGTH })
          : "";

  const feedbackError =
    feedbackTouched && !feedbackMessage.trim()
      ? t("feedback.complaints.messageRequired")
      : feedbackTouched && feedbackMessage.trim().length > MAX_FEEDBACK_LENGTH
        ? t("feedback.complaints.messageTooLong", { max: MAX_FEEDBACK_LENGTH })
        : "";

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    setReviewTouched(true);
    setReviewSuccess("");
    const message = reviewMessage.trim();
    if (rating < 1 || !message || message.length > MAX_REVIEW_LENGTH) return;

    try {
      await createReview.mutateAsync({ rating, message });
      setRating(0);
      setReviewMessage("");
      setReviewTouched(false);
      setReviewSuccess(t("feedback.reviews.success"));
    } catch {
      // mutation error rendered below
    }
  };

  const handleFeedbackSubmit = async (e) => {
    e.preventDefault();
    setFeedbackTouched(true);
    setFeedbackSuccess("");
    const message = feedbackMessage.trim();
    if (!message || message.length > MAX_FEEDBACK_LENGTH) return;

    try {
      await createFeedback.mutateAsync({
        name: name.trim() || undefined,
        contact: contact.trim() || undefined,
        message,
        type: feedbackType,
      });
      setName("");
      setContact("");
      setFeedbackMessage("");
      setFeedbackType("feedback");
      setFeedbackTouched(false);
      setFeedbackSuccess(t("feedback.complaints.success"));
    } catch {
      // mutation error rendered below
    }
  };

  return (
    <section className="py-14 sm:py-18 md:py-20" aria-labelledby="feedback-title">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-athena-gold">
          {t("feedback.eyebrow")}
        </p>
        <h2
          id="feedback-title"
          className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight text-text-heading sm:text-5xl"
        >
          {t("feedback.title")}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm/6 text-text-muted sm:text-base/7">
          {t("feedback.subtitle")}
        </p>
      </div>

      <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-2 lg:gap-8">
        {/* Reviews */}
        <div className="surface-elevated min-w-0 p-5 sm:p-7">
          <div>
            <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-athena-gold">
              {t("feedback.reviews.label")}
            </p>
            <h3 className="mt-2 font-heading text-2xl font-semibold text-text-heading">
              {t("feedback.reviews.title")}
            </h3>
          </div>

          <form onSubmit={handleReviewSubmit} className="mt-6 border-b border-border pb-6" noValidate>
            <p className="text-sm font-medium text-text-heading">{t("feedback.reviews.rateLabel")}</p>
            <div className="mt-3">
              <StarRating
                value={rating}
                onChange={(v) => {
                  setRating(v);
                  setReviewTouched(true);
                  setReviewSuccess("");
                }}
                interactive
                size="lg"
                label={t("feedback.reviews.rateLabel")}
              />
            </div>

            <label className="mt-5 block">
              <span className="text-sm font-medium text-text-heading">{t("feedback.reviews.messageLabel")}</span>
              <textarea
                value={reviewMessage}
                onChange={(e) => {
                  setReviewMessage(e.target.value);
                  setReviewSuccess("");
                }}
                onBlur={() => setReviewTouched(true)}
                rows={4}
                maxLength={MAX_REVIEW_LENGTH}
                placeholder={t("feedback.reviews.placeholder")}
                className="mt-2 w-full rounded-control border border-border bg-surface px-4 py-3 text-sm-plus leading-6 text-text-body placeholder:text-text-subtle transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-primary/10"
              />
            </label>
            <div className="mt-2 flex items-center justify-between gap-3 text-2xs text-text-subtle">
              <span>{t("feedback.reviews.messageHint")}</span>
              <span>{reviewMessage.length}/{MAX_REVIEW_LENGTH}</span>
            </div>

            {reviewError ? (
              <p className="mt-3 flex items-start gap-2 text-sm text-danger" role="alert">
                <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{reviewError}</span>
              </p>
            ) : null}
            {createReview.isError && !reviewError ? (
              <p className="mt-3 flex items-start gap-2 text-sm text-danger" role="alert">
                <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{t("feedback.reviews.error")}</span>
              </p>
            ) : null}
            {reviewSuccess ? (
              <p className="mt-3 rounded-control bg-success-tint px-3 py-2 text-sm text-success" role="status">
                {reviewSuccess}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={createReview.isPending}
              className="mt-4 inline-flex min-h-11 items-center justify-center gap-2 rounded-button bg-gradient-primary px-5 text-sm font-semibold text-white shadow-floating transition-all duration-300 hover:-translate-y-0.5 hover:shadow-floating-hover disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
            >
              {createReview.isPending ? (
                <LuLoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LuStar className="size-4" aria-hidden="true" />
              )}
              {t("feedback.reviews.submit")}
            </button>
          </form>


        </div>

        {/* Complaints / Feedback */}
        <div className="surface-elevated min-w-0 p-5 sm:p-7">
          <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-athena-gold">
            {t("feedback.complaints.label")}
          </p>
          <h3 className="mt-2 font-heading text-2xl font-semibold text-text-heading">
            {t("feedback.complaints.title")}
          </h3>
          <p className="mt-3 text-sm/6 text-text-muted">
            {t("feedback.complaints.description")}
          </p>

          <form onSubmit={handleFeedbackSubmit} className="mt-6 space-y-4" noValidate>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-medium text-text-heading">
                  {t("feedback.complaints.nameLabel")} <span className="font-normal text-text-subtle">({t("feedback.optional")})</span>
                </span>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  autoComplete="name"
                  placeholder={t("feedback.complaints.namePlaceholder")}
                  className="mt-2 min-h-11 w-full rounded-control border border-border bg-surface px-4 py-2.5 text-sm-plus text-text-body placeholder:text-text-subtle transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-primary/10"
                />
              </label>

              <label className="block">
                <span className="text-sm font-medium text-text-heading">
                  {t("feedback.complaints.contactLabel")} <span className="font-normal text-text-subtle">({t("feedback.optional")})</span>
                </span>
                <input
                  type="text"
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  maxLength={120}
                  autoComplete="email"
                  placeholder={t("feedback.complaints.contactPlaceholder")}
                  className="mt-2 min-h-11 w-full rounded-control border border-border bg-surface px-4 py-2.5 text-sm-plus text-text-body placeholder:text-text-subtle transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-primary/10"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-medium text-text-heading">{t("feedback.complaints.typeLabel")}</span>
              <div className="mt-2 grid grid-cols-2 gap-2">
                {["feedback", "complaint"].map((type) => {
                  const active = feedbackType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setFeedbackType(type)}
                      aria-pressed={active}
                      className={`min-h-11 rounded-control border px-4 py-2 text-sm font-medium transition-all duration-200 cursor-pointer ${
                        active
                          ? "border-primary bg-primary-tint text-primary"
                          : "border-border bg-surface text-text-muted hover:border-border-strong hover:bg-surface-hover"
                      }`}
                    >
                      {t(`feedback.complaints.types.${type}`)}
                    </button>
                  );
                })}
              </div>
            </label>

            <label className="block">
              <span className="text-sm font-medium text-text-heading">{t("feedback.complaints.messageLabel")}</span>
              <textarea
                value={feedbackMessage}
                onChange={(e) => {
                  setFeedbackMessage(e.target.value);
                  setFeedbackSuccess("");
                }}
                onBlur={() => setFeedbackTouched(true)}
                rows={6}
                maxLength={MAX_FEEDBACK_LENGTH}
                placeholder={t("feedback.complaints.messagePlaceholder")}
                className="mt-2 w-full rounded-control border border-border bg-surface px-4 py-3 text-sm-plus leading-6 text-text-body placeholder:text-text-subtle transition-colors hover:border-border-strong focus:border-border-focus focus:outline-none focus:ring-2 focus:ring-primary/10"
              />
            </label>
            <div className="flex items-center justify-between gap-3 text-2xs text-text-subtle">
              <span>{t("feedback.complaints.messageHint")}</span>
              <span>{feedbackMessage.length}/{MAX_FEEDBACK_LENGTH}</span>
            </div>

            {feedbackError ? (
              <p className="flex items-start gap-2 text-sm text-danger" role="alert">
                <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{feedbackError}</span>
              </p>
            ) : null}
            {createFeedback.isError && !feedbackError ? (
              <p className="flex items-start gap-2 text-sm text-danger" role="alert">
                <LuCircleAlert className="mt-0.5 size-4 shrink-0" aria-hidden="true" />
                <span>{t("feedback.complaints.error")}</span>
              </p>
            ) : null}
            {feedbackSuccess ? (
              <p className="rounded-control bg-success-tint px-3 py-2 text-sm text-success" role="status">
                {feedbackSuccess}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={createFeedback.isPending}
              className="inline-flex min-h-11 items-center justify-center gap-2 rounded-button border border-primary bg-surface px-5 text-sm font-semibold text-primary transition-all duration-300 hover:-translate-y-0.5 hover:bg-primary hover:text-white hover:shadow-floating disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 cursor-pointer"
            >
              {createFeedback.isPending ? (
                <LuLoaderCircle className="size-4 animate-spin" aria-hidden="true" />
              ) : (
                <LuSend className="size-4" aria-hidden="true" />
              )}
              {t("feedback.complaints.submit")}
            </button>
          </form>
        </div>
      </div>
    </section>
  );
}

export default FeedbackSection;
