import { Link, useLocation } from "react-router";
import { useTranslation } from "react-i18next";
import LanguageSwitcher from "./LanguageSwitcher";
import logo from "../assets/logo.png";

function Navbar() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const isHome = pathname === "/";
  const storyHref = isHome ? "#story" : "/#story";
  const tableHref = isHome ? "#favorites" : "/#favorites";

  return (
    <header className="flex min-h-19 items-center justify-between gap-4 border-b border-border sm:min-h-23 sm:gap-5">
      <Link
        className="inline-flex min-h-11 items-center gap-3 text-text-heading no-underline"
        to="/"
        aria-label={t("nav.homeLabel")}
      >
        <img
          className="size-11 rounded-full border border-border-strong object-cover"
          src={logo}
          alt={t("nav.logoAlt")}
        />
        <span className="grid gap-0.5">
          <strong className="font-heading text-sm tracking-widest sm:text-base">
            ATHENA
          </strong>
          <small className="text-2xs tracking-eyebrow text-text-muted">
            GREEK TAVERNA
          </small>
        </span>
      </Link>

      <nav
        className="mx-auto hidden items-center gap-6 md:flex lg:gap-10"
        aria-label={t("nav.main")}
      >
        <a href={storyHref}>{t("nav.story")}</a>
        <Link to="/Chat">{t("nav.Ask Ai")}</Link>
        <Link to="/Menu">{t("nav.menu")}</Link>
      </nav>

      <div className="flex items-center gap-2 sm:gap-3">
        {/* Compact navigation for screens where the main nav is hidden */}
        <Link className="md:hidden" to="/Menu">
          {t("nav.menu")}
        </Link>

        <span className="hidden items-center gap-2 font-heading text-sm italic text-text-muted sm:flex">
          <span className="size-1.5 rounded-full bg-athena-gold" />
          {t("nav.tagline")}
        </span>

        <LanguageSwitcher />
      </div>
    </header>
  );
}

export default Navbar;
