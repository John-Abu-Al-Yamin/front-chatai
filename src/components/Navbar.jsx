import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
import logo from "../assets/logo.png";

function Navbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const storyHref = isHome ? "#story" : "/#story";

  const mobileLinkClass = (active) =>
    `inline-flex min-h-10 flex-1 items-center justify-center rounded-control px-3 py-2 text-sm font-medium no-underline transition-all duration-200 ${
      active
        ? "bg-primary-tint text-primary shadow-[inset_0_0_0_1px_rgba(34,76,101,0.08)]"
        : "text-text-muted hover:bg-surface-hover hover:text-text-heading"
    }`;

  return (
    <header className="border-b border-border">
      <div className="flex min-h-19 items-center justify-between gap-3 py-2 sm:min-h-23 sm:gap-5">
        <Link
          className="inline-flex min-h-11 min-w-0 items-center gap-3 text-text-heading no-underline"
          to="/"
          aria-label={t("nav.homeLabel")}
        >
          <img
            className="size-10 shrink-0 rounded-full border border-border-strong object-cover sm:size-11"
            src={logo}
            alt={t("nav.logoAlt")}
          />
          <span className="grid min-w-0 gap-0.5">
            <strong className="truncate font-heading text-sm tracking-widest sm:text-base">
              ATHENA
            </strong>
            <small className="truncate text-2xs tracking-eyebrow text-text-muted">
              GREEK TAVERNA
            </small>
          </span>
        </Link>

        <nav
          className="mx-auto hidden items-center gap-6 md:flex lg:gap-10"
          aria-label={t("nav.main")}
        >
          <a className="text-sm font-medium text-text-body no-underline transition-colors hover:text-primary" href={storyHref}>
            {t("nav.story")}
          </a>
          <Link className="text-sm font-medium text-text-body no-underline transition-colors hover:text-primary" to="/Chat">
            {t("nav.askAi")}
          </Link>
          <Link className="text-sm font-medium text-text-body no-underline transition-colors hover:text-primary" to="/Menu">
            {t("nav.menu")}
          </Link>
        </nav>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <span className="hidden items-center gap-2 font-heading text-sm italic text-text-muted lg:flex">
            <span className="size-1.5 rounded-full bg-athena-gold" />
            {t("nav.tagline")}
          </span>
          <LanguageSwitcher />
        </div>
      </div>

      {/* Mobile navigation */}
      <nav
        className="grid grid-cols-3 gap-1.5 border-t border-border/70 pb-3 pt-2 md:hidden"
        aria-label={t("nav.main")}
      >
        <a className={mobileLinkClass(false)} href={storyHref}>
          {t("nav.story")}
        </a>
        <Link className={mobileLinkClass(pathname === "/Chat")} to="/Chat">
          {t("nav.askAi")}
        </Link>
        <Link className={mobileLinkClass(pathname === "/Menu")} to="/Menu">
          {t("nav.menu")}
        </Link>
      </nav>
    </header>
  );
}

export default Navbar;
