import { LuRotateCcw, LuUtensilsCrossed } from "react-icons/lu";
import logo from "../../assets/logo.png";
/**
 * Clean, minimal header showing the restaurant AI assistant identity and New Chat action.
 */
function ChatHeader({ onNewChat, canReset = false, isPending = false }) {
  return (
    <header className="flex shrink-0 items-center justify-between gap-3 border-b border-border bg-surface px-4 py-3 sm:px-6 sm:py-4">
      <div className="flex min-w-0 items-center gap-3">
        {/* <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control border border-border bg-primary-tint text-primary"
        >
        </span> */}
          <img
            src={logo}
            alt="logo"
            className="h-12 w-12 rounded-full object-cover"
            width={40}
            height={40}
          />
        <div className="min-w-0 text-start">
          <h1 className="truncate font-heading text-card-title font-semibold leading-tight text-text-heading">
            Athena Assistant
          </h1>
          <p className="truncate text-xs-plus text-text-muted">
            Ask about dishes, ingredients &amp; prices
          </p>
        </div>
      </div>

      <button
        type="button"
        onClick={onNewChat}
        disabled={isPending || !canReset}
        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-control border border-border bg-surface px-3 py-2 text-sm-plus font-semibold text-text-body hover:border-border-strong hover:bg-surface-hover cursor-pointer disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-border disabled:hover:bg-surface"
      >
        <LuRotateCcw className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
        <span>New Chat</span>
      </button>
    </header>
  );
}

export default ChatHeader;
