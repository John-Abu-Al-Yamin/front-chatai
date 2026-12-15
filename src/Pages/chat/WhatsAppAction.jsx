import { useTranslation } from "react-i18next";
import { FaWhatsapp } from "react-icons/fa";
import { buildWhatsAppUrl } from "../../config/whatsapp";
import { getLanguageDirection } from "../../i18n";

function WhatsAppAction({ action, language }) {
  const { t } = useTranslation();

  if (!action || action.type !== "whatsapp") return null;

  const href = buildWhatsAppUrl(action);
  if (!href) return null;

  const label =
    typeof action.label === "string" && action.label.trim()
      ? action.label
      : t("chat.whatsapp.contact");
  const direction = language ? getLanguageDirection(language) : undefined;

  return (
    <div className="mt-3 flex w-full max-w-full" dir={direction}>
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={label}
        title={label}
        className="whatsapp-action inline-flex max-w-full items-center gap-2.5 rounded-control px-4 py-2.5 text-sm-plus font-semibold text-white shadow-sm cursor-pointer"
      >
        <FaWhatsapp className="h-5 w-5 shrink-0 text-white" aria-hidden="true" />
        <span className="min-w-0 break-words text-white">{label}</span>
      </a>
    </div>
  );
}

export default WhatsAppAction;
