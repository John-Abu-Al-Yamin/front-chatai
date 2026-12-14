import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { LuCheck, LuChevronDown, LuGlobe } from "react-icons/lu";
import {
  LANGUAGE_STORAGE_KEY,
  SUPPORTED_LANGUAGES,
  getLanguageDirection,
} from "../i18n";

function LanguageSwitcher({ compact = false, className = "" }) {
  const { i18n, t } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const currentCode = (i18n.resolvedLanguage || i18n.language || "en")
    .split("-")[0]
    .toLowerCase();
  const currentLanguage =
    SUPPORTED_LANGUAGES.find((language) => language.code === currentCode) ??
    SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = (event) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setIsOpen(false);
    };

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, code);
    } catch {
      // Ignore storage restrictions; i18next still updates the UI.
    }
    setIsOpen(false);
  };

  return (
    <div ref={containerRef} className={`relative ${className}`}>
      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={t("common.language")}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        title={t("common.selectLanguage")}
        className="inline-flex min-h-9 items-center gap-1.5 rounded-control border border-border-strong bg-surface px-2.5 py-1.5 text-xs font-semibold text-text-heading transition-colors hover:border-athena-gold hover:bg-surface-hover cursor-pointer"
      >
        <LuGlobe
          className="size-4 shrink-0 text-athena-gold"
          aria-hidden="true"
        />
        <span className={compact ? "tracking-wide" : "hidden sm:inline"}>
          {compact ? currentLanguage.shortName : currentLanguage.nativeName}
        </span>
        <LuChevronDown
          className={`size-3.5 shrink-0 text-text-muted transition-transform ${isOpen ? "rotate-180" : ""}`}
          aria-hidden="true"
        />
      </button>

      {isOpen ? (
        <ul
          role="listbox"
          aria-label={t("common.selectLanguage")}
          className="absolute end-0 z-50 mt-2 min-w-44 overflow-hidden rounded-control border border-border bg-surface p-1 shadow-card"
        >
          {SUPPORTED_LANGUAGES.map((language) => {
            const isActive = language.code === currentCode;

            return (
              <li
                key={language.code}
                role="option"
                aria-selected={isActive}
                aria-label={language.nativeName}
              >
                <button
                  type="button"
                  lang={language.code}
                  dir={getLanguageDirection(language.code)}
                  onClick={() => changeLanguage(language.code)}
                  className={`flex w-full items-center justify-between gap-3 rounded-[8px] px-3 py-2 text-start text-sm-plus transition-colors cursor-pointer ${
                    isActive
                      ? "bg-primary-tint font-semibold text-primary"
                      : "text-text-body hover:bg-surface-tint hover:text-text-heading"
                  }`}
                >
                  <span>{language.nativeName}</span>
                  <span className="text-2xs font-medium uppercase tracking-widest text-text-subtle">
                    {language.shortName}
                  </span>
                  {isActive ? (
                    <LuCheck
                      className="size-4 shrink-0 text-primary"
                      aria-hidden="true"
                    />
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}

export default LanguageSwitcher;
