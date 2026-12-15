import { useTranslation } from "react-i18next";
import { Link } from "react-router";
import { LuHouse, LuPlus, LuUtensilsCrossed } from "react-icons/lu";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import logo from "../../assets/logo.png";
/**
 * Clean, minimal header showing the restaurant AI assistant identity and chat navigation/actions.
 */
function ChatHeader({ onNewChat, canReset = false, isPending = false }) {
  const { t } = useTranslation();

  return (
    <header className="chat-header flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        <img
          src={logo}
          alt=""
          aria-hidden="true"
          className="h-11 w-11 shrink-0 rounded-full object-cover"
          width={40}
          height={40}
        />
        <div className="min-w-0 text-start">
          <h1 className="truncate font-heading text-card-title font-semibold leading-tight text-text-heading">
            {t("chat.assistantName")}
          </h1>
          <p className="truncate text-xs-plus text-text-muted">
            {t("chat.assistantSubtitle")}
          </p>
          <nav aria-label={t("nav.main")} className="mt-2 flex items-center gap-2">
            <Link
              to="/Menu"
              className="chat-nav-button inline-flex min-h-9 items-center gap-1.5 rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-text-heading no-underline hover:border-athena-gold hover:bg-surface-hover"
            >
              <LuUtensilsCrossed className="size-3.5 shrink-0 text-athena-gold" aria-hidden="true" />
              <span className="hidden sm:inline">{t("chat.goToMenu", { defaultValue: "Go to Menu" })}</span>
              <span className="sm:hidden">{t("common.menu", { defaultValue: "Menu" })}</span>
            </Link>
            <Link
              to="/"
              className="chat-nav-button inline-flex min-h-9 items-center gap-1.5 rounded-control border border-border bg-surface px-2.5 py-1.5 text-xs font-semibold text-text-heading no-underline hover:border-athena-gold hover:bg-surface-hover"
            >
              <LuHouse className="size-3.5 shrink-0 text-athena-gold" aria-hidden="true" />
              <span>{t("chat.home", { defaultValue: "Home" })}</span>
            </Link>
          </nav>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
        <LanguageSwitcher compact />

        <button
          type="button"
          onClick={onNewChat}
          disabled={isPending || !canReset}
          aria-label={t("chat.newChat")}
          title={t("chat.newChat")}
          className="chat-new-button inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-primary cursor-pointer disabled:cursor-not-allowed disabled:opacity-40"
        >
          <LuPlus className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
}

export default ChatHeader;
