import { useTranslation } from "react-i18next";
import { LuPlus } from "react-icons/lu";
import LanguageSwitcher from "../../components/LanguageSwitcher";
import logo from "../../assets/logo.png";
/**
 * Clean, minimal header showing the restaurant AI assistant identity and New Chat action.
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
          className="h-11 w-11 rounded-full object-cover"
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
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2">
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
