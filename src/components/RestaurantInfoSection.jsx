import { useMemo } from "react";
import { useTranslation } from "react-i18next";
import {
  LuCalendarClock,
  LuCircleAlert,
  LuClock3,
  LuLoaderCircle,
  LuMusic,
  LuTicket,
  LuUsers,
} from "react-icons/lu";
import { useRestaurantInfo } from "../hooks/useRestaurantInfo";

const DAY_ORDER = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const DAY_INDEX = {
  sunday: 0,
  monday: 1,
  tuesday: 2,
  wednesday: 3,
  thursday: 4,
  friday: 5,
  saturday: 6,
};

function formatTime(value, locale) {
  if (typeof value !== "string") return null;
  const match = value.trim().match(/^([01]\d|2[0-3]):([0-5]\d)$/);
  if (!match) return null;
  const date = new Date();
  date.setHours(Number(match[1]), Number(match[2]), 0, 0);
  try {
    return new Intl.DateTimeFormat(locale || "en", {
      hour: "numeric",
      minute: "2-digit",
    }).format(date);
  } catch {
    const hours = Number(match[1]);
    const minutes = match[2];
    const period = hours >= 12 ? "PM" : "AM";
    const hour12 = hours % 12 === 0 ? 12 : hours % 12;
    return `${hour12}:${minutes} ${period}`;
  }
}

function formatTimeRange(open, close, locale, t) {
  const openText = formatTime(open, locale);
  const closeText = formatTime(close, locale);
  if (!openText || !closeText) return t("restaurantInfo.hours.unavailable");
  return `${openText} - ${closeText}`;
}

function getDayIndex(day) {
  if (typeof day !== "string") return -1;
  return DAY_INDEX[day.trim().toLowerCase()] ?? -1;
}

const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function translateActivityText(value, field, t) {
  const text = typeof value === "string" ? value.trim() : null;
  if (!text) return "";
  const key = slugify(text);
  return key ? t(`restaurantInfo.activityContent.${key}.${field}`, { defaultValue: text }) : text;
}

function translateDay(day, t) {
  const index = getDayIndex(day);
  if (index === -1) return day || "";
  return t(`restaurantInfo.days.${DAY_ORDER[index]}`, { defaultValue: day });
}

function RestaurantInfoSection() {
  const { t, i18n } = useTranslation();
  const { data, isLoading, isError, refetch } = useRestaurantInfo();

  const info = data?.data ?? null;
  const workingHours = Array.isArray(info?.workingHours) ? info.workingHours : [];
  const recurringActivities = Array.isArray(info?.recurringActivities)
    ? info.recurringActivities
    : [];
  const events = Array.isArray(info?.events) ? info.events : [];

  const currentDayIndex = new Date().getDay();

  const orderedHours = useMemo(() => {
    const byIndex = new Map();
    workingHours.forEach((item) => {
      const index = getDayIndex(item?.day);
      if (index !== -1) byIndex.set(index, item);
    });
    return DAY_ORDER.map((day, index) => {
      const found = byIndex.get(index);
      return {
        day,
        open: found?.open ?? null,
        close: found?.close ?? null,
        isClosed: found?.isClosed === true,
      };
    });
  }, [workingHours]);

  const activeActivities = useMemo(
    () => recurringActivities.filter((activity) => activity?.isActive === true),
    [recurringActivities],
  );

  const locale = (i18n.resolvedLanguage || i18n.language || "en").split("-")[0];

  const formatCurrency = (fee) => {
    try {
      return new Intl.NumberFormat(locale, {
        style: "currency",
        currency: "EGP",
        maximumFractionDigits: 0,
      }).format(fee);
    } catch {
      return `${fee} EGP`;
    }
  };

  const formatFee = (fee) => {
    if (typeof fee !== "number" || Number.isNaN(fee) || fee <= 0) {
      return t("restaurantInfo.activities.freeEntry");
    }
    return t("restaurantInfo.activities.paidEntry", {
      amount: formatCurrency(fee),
    });
  };

  return (
    <section className="py-14 sm:py-18 md:py-20" aria-labelledby="restaurant-info-title">
      <div className="mx-auto max-w-2xl text-center">
        <p className="text-2xs font-semibold uppercase tracking-[0.2em] text-athena-gold">
          {t("restaurantInfo.eyebrow")}
        </p>
        <h2
          id="restaurant-info-title"
          className="mt-3 font-heading text-4xl font-semibold leading-tight tracking-tight text-text-heading sm:text-5xl"
        >
          {t("restaurantInfo.title")}
        </h2>
        <p className="mx-auto mt-4 max-w-xl text-sm/6 text-text-muted sm:text-base/7">
          {t("restaurantInfo.subtitle")}
        </p>
      </div>

      {isLoading ? (
        <div className="mt-10 flex items-center justify-center gap-3 py-12 text-sm text-text-muted">
          <LuLoaderCircle className="size-5 animate-spin text-athena-gold" aria-hidden="true" />
          <span>{t("restaurantInfo.loading")}</span>
        </div>
      ) : isError ? (
        <div className="mx-auto mt-10 max-w-md rounded-card border border-danger/20 bg-danger-tint px-5 py-5 text-center">
          <div className="flex items-center justify-center gap-2 text-sm text-danger">
            <LuCircleAlert className="size-4 shrink-0" aria-hidden="true" />
            <span>{t("restaurantInfo.error")}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="mt-4 inline-flex min-h-10 items-center justify-center rounded-button border border-primary bg-surface px-4 text-sm font-semibold text-primary transition-all duration-300 hover:bg-primary hover:text-white cursor-pointer"
          >
            {t("restaurantInfo.retry")}
          </button>
        </div>
      ) : (
        <div className="mt-10 grid gap-6 lg:mt-12 lg:grid-cols-2 lg:gap-8">
          <div className="surface-elevated min-w-0 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-tint text-primary">
                <LuClock3 className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-athena-gold">
                  {t("restaurantInfo.hours.label")}
                </p>
                <h3 className="mt-1 font-heading text-2xl font-semibold text-text-heading">
                  {t("restaurantInfo.hours.title")}
                </h3>
              </div>
            </div>

            {orderedHours.length > 0 ? (
              <ul className="mt-6 divide-y divide-border">
                {orderedHours.map((item, index) => {
                  const isToday = index === currentDayIndex;
                  const closed = item.isClosed === true;
                  return (
                    <li
                      key={item.day}
                      className={`flex items-center justify-between gap-4 py-3 text-sm sm:text-sm-plus ${
                        isToday ? "rounded-control bg-primary-tint/60 px-3 -mx-3" : ""
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span className={`font-medium ${isToday ? "text-primary" : "text-text-heading"}`}>
                          {translateDay(item.day, t)}
                        </span>
                        {isToday ? (
                          <span className="inline-flex items-center rounded-pill bg-primary/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-[0.1em] text-primary">
                            {t("restaurantInfo.hours.today")}
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={
                          closed
                            ? "shrink-0 font-medium text-danger"
                            : "shrink-0 text-text-muted"
                        }
                      >
                        {closed
                          ? t("restaurantInfo.hours.closed")
                          : formatTimeRange(item.open, item.close, locale, t)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <p className="mt-6 text-sm text-text-muted">{t("restaurantInfo.hours.empty")}</p>
            )}
          </div>

          <div className="surface-elevated min-w-0 p-5 sm:p-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-tint text-primary">
                <LuMusic className="size-5" aria-hidden="true" />
              </span>
              <div>
                <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-athena-gold">
                  {t("restaurantInfo.activities.label")}
                </p>
                <h3 className="mt-1 font-heading text-2xl font-semibold text-text-heading">
                  {t("restaurantInfo.activities.title")}
                </h3>
              </div>
            </div>

            {activeActivities.length > 0 ? (
              <div className="mt-6 space-y-4">
                {activeActivities.map((activity) => {
                  const details = activity?.details && typeof activity.details === "object" ? activity.details : {};
                  const start = formatTime(activity?.startTime, locale);
                  const end = formatTime(activity?.endTime, locale);
                  const timeText = start && end ? `${start} - ${end}` : null;
                  const dayLabel = translateDay(activity?.day, t);
                  return (
                    <article
                      key={activity._id || `${activity.name}-${activity.day}`}
                      className="rounded-card border border-border bg-surface-tint/40 p-4 sm:p-5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h4 className="font-heading text-lg font-semibold text-text-heading">
                            {translateActivityText(activity?.name, "name", t)}
                          </h4>
                          {activity.description ? (
                            <p className="mt-1 text-sm/6 text-text-muted">
                              {translateActivityText(activity.description, "description", t)}
                            </p>
                          ) : null}
                        </div>
                        {activity.day ? (
                          <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface px-3 py-1 text-2xs font-semibold tracking-wide text-primary border border-border">
                            <LuCalendarClock className="size-3.5" aria-hidden="true" />
                            {dayLabel}
                          </span>
                        ) : null}
                      </div>

                      <dl className="mt-4 grid gap-3 text-sm sm:grid-cols-2">
                        {details.performer ? (
                          <div className="flex items-start gap-2">
                            <LuUsers className="mt-0.5 size-4 shrink-0 text-athena-gold" aria-hidden="true" />
                            <div>
                              <dt className="text-2xs uppercase tracking-[0.1em] text-text-subtle">
                                {t("restaurantInfo.activities.performer")}
                              </dt>
                              <dd className="mt-0.5 text-text-body">
                                {translateActivityText(details.performer, "performer", t)}
                              </dd>
                            </div>
                          </div>
                        ) : null}
                        {details.musicType ? (
                          <div className="flex items-start gap-2">
                            <LuMusic className="mt-0.5 size-4 shrink-0 text-athena-gold" aria-hidden="true" />
                            <div>
                              <dt className="text-2xs uppercase tracking-[0.1em] text-text-subtle">
                                {t("restaurantInfo.activities.musicType")}
                              </dt>
                              <dd className="mt-0.5 text-text-body">
                                {translateActivityText(details.musicType, "musicType", t)}
                              </dd>
                            </div>
                          </div>
                        ) : null}
                        {details.atmosphere ? (
                          <div className="sm:col-span-2">
                            <dt className="text-2xs uppercase tracking-[0.1em] text-text-subtle">
                              {t("restaurantInfo.activities.atmosphere")}
                            </dt>
                            <dd className="mt-0.5 text-text-body">
                              {translateActivityText(details.atmosphere, "atmosphere", t)}
                            </dd>
                          </div>
                        ) : null}
                        {details.additionalInfo ? (
                          <div className="sm:col-span-2">
                            <dt className="text-2xs uppercase tracking-[0.1em] text-text-subtle">
                              {t("restaurantInfo.activities.additionalInfo")}
                            </dt>
                            <dd className="mt-0.5 text-text-body">
                              {translateActivityText(details.additionalInfo, "additionalInfo", t)}
                            </dd>
                          </div>
                        ) : null}
                      </dl>

                      <div className="mt-4 flex flex-wrap gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-pill bg-success-tint px-3 py-1 text-2xs font-medium text-success">
                          <LuTicket className="size-3.5" aria-hidden="true" />
                          {formatFee(details.entranceFee)}
                        </span>
                        <span
                          className={`inline-flex items-center rounded-pill px-3 py-1 text-2xs font-medium ${
                            details.reservationRequired
                              ? "bg-warning-tint text-warning"
                              : "bg-primary-tint text-primary"
                          }`}
                        >
                          {details.reservationRequired
                            ? t("restaurantInfo.activities.reservationRequired")
                            : t("restaurantInfo.activities.noReservation")}
                        </span>
                        {timeText ? (
                          <span className="inline-flex items-center gap-1.5 rounded-pill bg-surface px-3 py-1 text-2xs font-medium text-text-muted border border-border">
                            <LuClock3 className="size-3.5" aria-hidden="true" />
                            {timeText}
                          </span>
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            ) : (
              <p className="mt-6 text-sm text-text-muted">{t("restaurantInfo.activities.empty")}</p>
            )}
          </div>
        </div>
      )}

      {!isLoading && !isError && events.length > 0 ? (
        <div className="mt-6 surface-elevated p-5 sm:p-7">
          <div className="flex items-center gap-3">
            <span className="inline-flex size-10 items-center justify-center rounded-full bg-primary-tint text-primary">
              <LuCalendarClock className="size-5" aria-hidden="true" />
            </span>
            <div>
              <p className="text-2xs font-semibold uppercase tracking-[0.16em] text-athena-gold">
                {t("restaurantInfo.events.label")}
              </p>
              <h3 className="mt-1 font-heading text-2xl font-semibold text-text-heading">
                {t("restaurantInfo.events.title")}
              </h3>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {events.map((event, index) => (
              <article
                key={event._id || event.id || `${event.name || "event"}-${index}`}
                className="rounded-card border border-border bg-surface-tint/40 p-4"
              >
                <h4 className="font-heading text-lg font-semibold text-text-heading">
                  {event.name || event.title || t("restaurantInfo.events.untitled")}
                </h4>
                {event.description ? (
                  <p className="mt-1 text-sm/6 text-text-muted">{event.description}</p>
                ) : null}
                {event.date ? (
                  <p className="mt-3 text-2xs font-medium uppercase tracking-[0.1em] text-text-subtle">
                    {event.date}
                  </p>
                ) : null}
              </article>
            ))}
          </div>
        </div>
      ) : null}
    </section>
  );
}

export default RestaurantInfoSection;
