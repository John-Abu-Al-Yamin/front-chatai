import { useTranslation } from "react-i18next";

function Footer() {
  const { t } = useTranslation();

  return (
    <footer className="flex flex-col items-start justify-center gap-2 border-t border-border py-5 text-2xs tracking-widest text-text-muted sm:min-h-18 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
      <span className="font-heading text-xs italic tracking-normal">
        {t("home.story.welcomeGreek")}{" "}
        <i className="not-italic text-athena-gold">·</i>{" "}
        {t("home.footer.welcome")}
      </span>
      <span>{t("home.footer.madeWithHeart")}</span>
    </footer>
  );
}

export default Footer;
