import { useEffect, useRef, useState } from "react";
import { useChat } from "../../hooks/useChat";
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

function getFriendlyErrorMessage(error, serverMessage = null) {
  if (!error) {
    return (
      serverMessage ||
      "Something went wrong while getting a reply. Please try again."
    );
  }

  if (!error.response) {
    return "Unable to reach the assistant right now. Please check your connection and try again.";
  }

  const { status, data } = error.response;

  if (status === 400) {
    return (
      extractSafeValidationMessage(data) ||
      "Your message could not be processed. Please rephrase and try again."
    );
  }

  if (status === 404) {
    return "This conversation could not be found. You can retry or start a new chat.";
  }

  if (status >= 500) {
    return "The assistant is temporarily unavailable. Please try again in a moment.";
  }

  return "Something went wrong while getting a reply. Please try again.";
}

/**
 * Main restaurant AI chat container managing active conversationId and session messages.
 */
function ChatWindow() {
  const { mutate: sendChatMessage, isPending, reset: resetMutation } = useChat();

  const [conversationId, setConversationId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [errorMessage, setErrorMessage] = useState(null);
  const [failedMessage, setFailedMessage] = useState(null);
  const [inputResetKey, setInputResetKey] = useState(0);

  const isSubmittingRef = useRef(false);
  const sessionIdRef = useRef(0);
  const messageSeqRef = useRef(0);

  useEffect(() => {
    const viewport = window.visualViewport;
    const updateViewport = () => {
      const height = viewport?.height ?? window.innerHeight;
      const offsetTop = viewport?.offsetTop ?? 0;
      document.documentElement.style.setProperty(
        "--chat-viewport-height",
        `${Math.round(height)}px`,
      );
      document.documentElement.style.setProperty(
        "--chat-viewport-offset-top",
        `${Math.round(offsetTop)}px`,
      );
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

  const sendRequest = ({ text, messageId, activeConversationId }) => {
    const activeSession = sessionIdRef.current;
    isSubmittingRef.current = true;

    sendChatMessage(
      {
        message: text,
        conversationId: activeConversationId,
      },
      {
        onSuccess: (data) => {
          if (sessionIdRef.current !== activeSession) return;

          if (!data || data.success === false || typeof data.reply !== "string") {
            const safeMsg = extractSafeValidationMessage(data);
            setFailedMessage({ id: messageId, text });
            setMessages((prev) =>
              prev.map((m) =>
                m.id === messageId ? { ...m, status: "error" } : m,
              ),
            );
            setErrorMessage(getFriendlyErrorMessage(null, safeMsg));
            return;
          }

          if (data.conversationId) {
            setConversationId((prev) => prev ?? data.conversationId);
          }

          messageSeqRef.current += 1;
          const assistantMessage = {
            id: `msg-${activeSession}-${messageSeqRef.current}`,
            role: "assistant",
            content: data.reply,
            language: data.language || null,
            images: Array.isArray(data.images) ? data.images : [],
            status: "sent",
          };

          setMessages((prev) =>
            prev
              .map((m) => (m.id === messageId ? { ...m, status: "sent" } : m))
              .concat(assistantMessage),
          );
          setFailedMessage(null);
          setErrorMessage(null);
        },
        onError: (error) => {
          if (sessionIdRef.current !== activeSession) return;

          setFailedMessage({ id: messageId, text });
          setMessages((prev) =>
            prev.map((m) =>
              m.id === messageId ? { ...m, status: "error" } : m,
            ),
          );
          setErrorMessage(getFriendlyErrorMessage(error));
        },
        onSettled: () => {
          if (sessionIdRef.current === activeSession) {
            isSubmittingRef.current = false;
          }
        },
      },
    );
  };

  const handleSendMessage = (rawText) => {
    const trimmed = rawText.trim();
    if (!trimmed || isPending || isSubmittingRef.current) return false;

    messageSeqRef.current += 1;
    const messageId = `msg-${sessionIdRef.current}-${messageSeqRef.current}`;

    setErrorMessage(null);
    setFailedMessage(null);
    setMessages((prev) => [
      ...prev,
      {
        id: messageId,
        role: "user",
        content: trimmed,
        status: "sent",
      },
    ]);

    sendRequest({
      text: trimmed,
      messageId,
      activeConversationId: conversationId,
    });

    return true;
  };

  const handleRetry = () => {
    if (!failedMessage || isPending || isSubmittingRef.current) return;

    setErrorMessage(null);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === failedMessage.id ? { ...m, status: "sent" } : m,
      ),
    );

    sendRequest({
      text: failedMessage.text,
      messageId: failedMessage.id,
      activeConversationId: conversationId,
    });
  };

  const handleNewChat = () => {
    if (isPending || isSubmittingRef.current) return;

    sessionIdRef.current += 1;
    isSubmittingRef.current = false;
    setConversationId(null);
    setMessages([]);
    setFailedMessage(null);
    setErrorMessage(null);
    setInputResetKey((prev) => prev + 1);
    resetMutation();
  };

  const canReset = messages.length > 0 || Boolean(errorMessage);

  return (
    <main className="flex min-h-dvh w-full justify-center bg-app [background-image:var(--gradient-glow)] sm:px-4 sm:py-6">
      <section
        aria-label="Restaurant AI Menu Assistant"
        className="chat-app-shell flex h-dvh w-full max-w-chat flex-col overflow-hidden sm:h-[calc(100dvh-3rem)] sm:rounded-panel"
      >
        <ChatHeader
          onNewChat={handleNewChat}
          canReset={canReset}
          isPending={isPending}
        />

        <MessageList
          messages={messages}
          isPending={isPending}
          errorMessage={errorMessage}
          onRetry={failedMessage ? handleRetry : null}
          onSendSuggestion={handleSendMessage}
        />

        <ChatInput
          key={inputResetKey}
          onSend={handleSendMessage}
          isSending={isPending}
        />
      </section>
    </main>
  );
}

export default ChatWindow;
