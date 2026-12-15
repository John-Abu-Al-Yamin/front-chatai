export const WHATSAPP_URL_BASE = "https://wa.me";

export const buildWhatsAppUrl = (action) => {
  if (!action || typeof action !== "object") return null;

  if (typeof action.url === "string" && action.url.trim()) {
    return action.url;
  }

  const phone = typeof action.phone === "string"
    ? action.phone.replace(/[^\d]/g, "")
    : "";
  if (!phone) return null;

  const message = typeof action.message === "string" ? action.message : "";
  return `${WHATSAPP_URL_BASE}/${encodeURIComponent(phone)}?text=${encodeURIComponent(message)}`;
};
