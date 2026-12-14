import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";

import en from "./locales/en/translation.json";
import ar from "./locales/ar/translation.json";
import de from "./locales/de/translation.json";
import fr from "./locales/fr/translation.json";

export const LANGUAGE_STORAGE_KEY = "athena-language";

export const SUPPORTED_LANGUAGES = [
  { code: "en", nativeName: "English", shortName: "EN", dir: "ltr" },
  { code: "ar", nativeName: "العربية", shortName: "AR", dir: "rtl" },
  { code: "de", nativeName: "Deutsch", shortName: "DE", dir: "ltr" },
  { code: "fr", nativeName: "Français", shortName: "FR", dir: "ltr" },
];

const SUPPORTED_CODES = SUPPORTED_LANGUAGES.map((language) => language.code);

const resources = {
  en: { translation: en },
  ar: { translation: ar },
  de: { translation: de },
  fr: { translation: fr },
};

const getBaseLanguage = (language) =>
  (language || "en").split("-")[0].toLowerCase();

export const getLanguageDirection = (language) =>
  getBaseLanguage(language) === "ar" ? "rtl" : "ltr";

export const syncDocumentLanguage = (language) => {
  if (typeof document === "undefined") return;

  const baseLanguage = getBaseLanguage(language);
  const direction = getLanguageDirection(baseLanguage);

  document.documentElement.lang = baseLanguage;
  document.documentElement.dir = direction;
  document.documentElement.dataset.language = baseLanguage;
};

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources,
    fallbackLng: "en",
    supportedLngs: SUPPORTED_CODES,
    nonExplicitSupportedLngs: true,
    load: "languageOnly",
    detection: {
      order: ["localStorage", "navigator", "htmlTag"],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      caches: ["localStorage"],
    },
    interpolation: {
      escapeValue: false,
    },
    returnNull: false,
  });

syncDocumentLanguage(i18n.resolvedLanguage || i18n.language);

i18n.on("languageChanged", (language) => {
  syncDocumentLanguage(language);
});

export default i18n;
