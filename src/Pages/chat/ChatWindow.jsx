import { useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { useWelcomeSuggestions } from "../../hooks/useChat";
import { useMenu } from "../../hooks/useMenu";
import { sendMessage } from "../../api/chat.api";
import ChatHeader from "./ChatHeader";
import ChatInput from "./ChatInput";
import MessageList from "./MessageList";

function extractSafeValidationMessage(data) {
  const candidate =
    typeof data?.message === "string"
      ? data.message
      : typeof data?.error === "string"
        ? data.error
        : null;

  if (!candidate) return null;
  const trimmed = candidate.trim();
  if (!trimmed || trimmed.length > 180 || /\bat\s+\S+\s*\(/.test(trimmed)) {
    return null;
  }
  return trimmed;
}

function getFriendlyErrorMessage(t, error, serverMessage = null) {
  if (!error) {
    return serverMessage || t("chat.errors.generic");
  }
  if (error?.name === "AbortError") return null;
  if (error?.response) {
    const { status, data } = error.response;
    if (status === 400) return extractSafeValidationMessage(data) || t("chat.errors.invalid");
    if (status === 404) return t("chat.errors.notFound");
    if (status >= 500) return t("chat.errors.server");
    return t("chat.errors.generic");
  }
  if (typeof error?.statusCode === "number") {
    if (error.statusCode === 400) return error.message || t("chat.errors.invalid");
    if (error.statusCode === 404) return t("chat.errors.notFound");
    if (error.statusCode >= 500) return t("chat.errors.server");
  }
  if (error instanceof TypeError || /network|fetch/i.test(error?.message || "")) {
    return t("chat.errors.network");
  }
  return serverMessage || t("chat.errors.generic");
}

function normalizeSuggestions(items) {
  if (!Array.isArray(items)) return [];
  const seen = new Set();
  return items
    .map((item) => {
      const text = typeof item?.text === "string" ? item.text.trim() : "";
      if (!text) return null;
      const key = text.toLowerCase();
      if (seen.has(key)) return null;
      seen.add(key);
      return { text, category: typeof item?.category === "string" ? item.category : "general" };
    })
    .filter(Boolean)
    .slice(0, 5);
}

function normalizeActions(items) {
  if (!Array.isArray(items)) return [];
  return items
    .filter((item) => item?.type === "whatsapp")
    .map((item) => ({
      type: "whatsapp",
      label: typeof item.label === "string" ? item.label : "",
      phone: typeof item.phone === "string" ? item.phone : "",
      message: typeof item.message === "string" ? item.message : "",
      url: typeof item.url === "string" ? item.url : "",
    }));
}

function normalizeIntent(value) {
  return value === "reservation" || value === "contact_staff" ? value : "none";
}

/**
 * Main restaurant AI chat container managing conversationId, messages, and Theo suggestions.
 * Uses the standard /chat request/response endpoint for assistant replies.
 */
function ChatWindow() {
  const { t, i18n } = useTranslation();
  const appLanguage = (i18n.resolvedLanguage || i18n.language || "en").split("-")[0].toLowerCase();
  const {
    data: welcomeData,
    isLoading: isWelcomeLoading,
    isError: isWelcomeError,
  } = useWelcomeSuggestions(appLanguage);

  const [searchParams, setSearchParams] = useSearchParams();
  const dishId = searchParams.get("dishId");
  const { data: menuData, isLoading: isMenuLoading } = useMenu({ enabled: Boolean(dishId) });
  const preselectedDish = useMemo(() => {
    if (!dishId) return null;
    const items = Array.isArray(menuData?.data) ? menuData.data : [];
    return items.find((item) => String(item._id) === dishId || item.name === dishId) || null;
  }, [dishId, menuData]);

  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [errorMessage, setErrorMessage] = useState(null);
  const [failedMessage, setFailedMessage] = useState(null);
  const [inputResetKey, setInputResetKey] = useState(0);
  const [activeSuggestions, setActiveSuggestions] = useState(null);
  const [isPending, setIsPending] = useState(false);

  const isSubmittingRef = useRef(false);
  const sessionIdRef = useRef(0);
  const messageSeqRef = useRef(0);
  const abortControllerRef = useRef(null);
  const autoAskStartedRef = useRef(false);

  useEffect(() => {
    const viewport = window.visualViewport;
    const updateViewport = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      document.documentElement.style.setProperty("--chat-viewport-height", `${Math.round(height)}px`);
      document.documentElement.style.setProperty("--chat-viewport-offset-top", `${Math.round(offsetTop)}px`);
    };
    updateViewport();
    viewport?.addEventListener("resize", updateViewport);
    viewport?.addEventListener("scroll", updateViewport);
    window.addEventListener("resize", updateViewport);
    return () => {
      viewport?.removeEventListener("resize", updateViewport);
      viewport?.removeEventListener("scroll", updateViewport);
      window.removeEventListener("resize", updateViewport);
      document.documentElement.style.removeProperty("--chat-viewport-height");
      document.documentElement.style.removeProperty("--chat-viewport-offset-top");
    };
  }, []);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const welcomeSuggestions = normalizeSuggestions(welcomeData?.suggestedQuestions);
  const showWelcome = messages.length === 0 && !isPending && !errorMessage;
  const suggestionsForDisplay = showWelcome
    ? welcomeSuggestions
    : normalizeSuggestions(activeSuggestions).slice(0, 3);

  const sendRequest = async ({ text, messageId, activeConversationId }) => {
    const activeSession = sessionIdRef.current;
    isSubmittingRef.current = true;
    setIsPending(true);

    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      const result = await sendMessage(
        { message: text, conversationId: activeConversationId },
        { signal: controller.signal },
      );

      if (sessionIdRef.current !== activeSession) return;

      const reply =
        typeof result?.reply === "string"
          ? result.reply
          : typeof result?.message === "string"
            ? result.message
            : "";

      if (!result || result.success === false || !reply) {
        const safeMsg = extractSafeValidationMessage(result);
        setMessages((prev) =>
          prev.map((m) => (m.id === messageId ? { ...m, status: "error" } : m)),
        );
        setFailedMessage({ id: messageId, text });
        setErrorMessage(getFriendlyErrorMessage(t, null, safeMsg));
        setActiveSuggestions(null);
        return;
      }

      if (result.conversationId) {
        setConversationId((prev) => prev ?? result.conversationId);
      }

      messageSeqRef.current += 1;
      const assistantMessageId = `msg-${activeSession}-${messageSeqRef.current}`;

      setMessages((prev) => [
        ...prev.map((m) => (m.id === messageId ? { ...m, status: "sent" } : m)),
        {
          id: assistantMessageId,
          role: "assistant",
          content: reply,
          language: typeof result.language === "string" ? result.language : null,
          images: Array.isArray(result.images) ? result.images : [],
          referencedDishes: Array.isArray(result.referencedDishes) ? result.referencedDishes : [],
          imageRequested: Boolean(result.imageRequested),
          intent: normalizeIntent(result.intent),
          actions: normalizeActions(result.actions),
          status: "sent",
        },
      ]);
      setActiveSuggestions(normalizeSuggestions(result.suggestedQuestions).slice(0, 3));
      setFailedMessage(null);
      setErrorMessage(null);
    } catch (error) {
      if (sessionIdRef.current !== activeSession) return;
      if (
        error?.name === "AbortError" ||
        error?.name === "CanceledError" ||
        error?.code === "ERR_CANCELED"
      ) {
        return;
      }

      setMessages((prev) =>
        prev.map((m) => (m.id === messageId ? { ...m, status: "error" } : m)),
      );
      setFailedMessage({ id: messageId, text });
      setErrorMessage(getFriendlyErrorMessage(t, error));
    } finally {
      if (sessionIdRef.current === activeSession) {
        isSubmittingRef.current = false;
        setIsPending(false);
        if (abortControllerRef.current === controller) {
          abortControllerRef.current = null;
        }
      }
    }
  };

  const handleSendMessage = (rawText) => {
    const trimmed = typeof rawText === "string" ? rawText.trim() : "";
    if (!trimmed || isPending || isSubmittingRef.current) return false;

    messageSeqRef.current += 1;
    const messageId = `msg-${sessionIdRef.current}-${messageSeqRef.current}`;

    setErrorMessage(null);
    setFailedMessage(null);
    setActiveSuggestions(null);
    setMessages((prev) => [...prev, { id: messageId, role: "user", content: trimmed, status: "sent" }]);

    void sendRequest({ text: trimmed, messageId, activeConversationId: conversationId });
    return true;
  };

  useEffect(() => {
    if (!dishId || autoAskStartedRef.current) return undefined;
    if (isMenuLoading && !menuData) return undefined;

    const timer = setTimeout(() => {
      if (autoAskStartedRef.current) return;
      autoAskStartedRef.current = true;
      setSearchParams({}, { replace: true });

      if (!preselectedDish) return;

      const question = t("chat.askAboutDish", { dish: preselectedDish.name });
      handleSendMessage(question);
    }, 0);

    return () => clearTimeout(timer);
  }, [dishId, isMenuLoading, menuData, preselectedDish, setSearchParams, t, handleSendMessage]);

  const handleRetry = () => {
    if (!failedMessage || isPending || isSubmittingRef.current) return;
    setErrorMessage(null);
    setMessages((prev) =>
      prev.map((m) => (m.id === failedMessage.id ? { ...m, status: "sent" } : m)),
    );
    void sendRequest({
      text: failedMessage.text,
      messageId: failedMessage.id,
      activeConversationId: conversationId,
    });
  };

  const handleNewChat = () => {
    if (isPending || isSubmittingRef.current) {
      // allow reset by aborting an in-flight request
      abortControllerRef.current?.abort();
      abortControllerRef.current = null;
      isSubmittingRef.current = false;
      setIsPending(false);
    }

    sessionIdRef.current += 1;
    isSubmittingRef.current = false;
    setConversationId(null);
    setMessages([]);
    setFailedMessage(null);
    setErrorMessage(null);
    setActiveSuggestions(null);
    setInputResetKey((prev) => prev + 1);
  };

  const canReset = messages.length > 0 || Boolean(errorMessage) || isPending;

  return (
    <main className="flex min-h-dvh w-full justify-center bg-app [background-image:var(--gradient-glow)] sm:px-4 sm:py-6">
      <section
        aria-label={t("chat.sectionLabel")}
        className="chat-app-shell flex h-dvh w-full max-w-chat flex-col overflow-hidden sm:h-[calc(100dvh-3rem)] sm:rounded-panel"
      >
        <ChatHeader onNewChat={handleNewChat} canReset={canReset} isPending={isPending} />

        <MessageList
          messages={messages}
          isPending={isPending}
          errorMessage={errorMessage}
          onRetry={failedMessage ? handleRetry : null}
          onSendSuggestion={handleSendMessage}
          suggestions={suggestionsForDisplay}
          suggestionsLoading={showWelcome && isWelcomeLoading}
          suggestionsError={showWelcome && isWelcomeError}
        />

        <ChatInput key={inputResetKey} onSend={handleSendMessage} isSending={isPending} />
      </section>
    </main>
  );
}

export default ChatWindow;
