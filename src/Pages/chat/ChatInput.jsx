import {useLayoutEffect, useRef, useState} from "react";
import {useTranslation} from "react-i18next";
import {LuSend} from "react-icons/lu";

const MAX_TEXTAREA_HEIGHT_PX = 144;
const MAX_MESSAGE_LENGTH = 2000;

/**
 * Floating glass input bar with multiline textarea and primary gradient send button.
 */
function ChatInput({onSend, isSending = false}) {
  const {t} = useTranslation();
  const [text, setText] = useState("");
  const textareaRef = useRef(null);

  const canSend = text.trim().length > 0 && !isSending;

  const resizeTextarea = (element) => {
    if (!element) return;
    element.style.height = "auto";
    element.style.height = `${Math.min(element.scrollHeight, MAX_TEXTAREA_HEIGHT_PX)}px`;
  };

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return undefined;

    resizeTextarea(textarea);
    const parent = textarea.parentElement;
    if (typeof ResizeObserver === "undefined" || !parent) return undefined;

    let previousWidth = parent.getBoundingClientRect().width;
    const observer = new ResizeObserver(() => {
      const width = parent.getBoundingClientRect().width;
      if (width !== previousWidth) {
        previousWidth = width;
        resizeTextarea(textarea);
      }
    });
    observer.observe(parent);
    return () => observer.disconnect();
  }, []);

  const handleChange = (event) => {
    setText(event.target.value);
    resizeTextarea(event.target);
  };

  const submitMessage = () => {
    if (!canSend) return;
    const accepted = onSend(text);
    if (accepted) {
      setText("");
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    submitMessage();
  };

  const handleKeyDown = (event) => {
    if (
      event.key === "Enter" &&
      !event.shiftKey &&
      !event.nativeEvent.isComposing
    ) {
      event.preventDefault();
      submitMessage();
    }
  };

  return (
    <div className="chat-input-dock shrink-0 px-3 pt-2 pb-3 sm:px-6 sm:pb-5">
      <form
        onSubmit={handleSubmit}
        className="chat-input-shell flex items-end gap-2 rounded-panel p-2"
      >
        <textarea
          ref={textareaRef}
          rows={1}
          dir="auto"
          value={text}
          maxLength={MAX_MESSAGE_LENGTH}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          aria-label={t("chat.input.label")}
          placeholder={t("chat.input.placeholder")}
          className="chat-input-textarea min-h-12 max-h-36 min-w-0 flex-1 resize-none rounded-control px-3.5 py-3 text-body leading-copy text-text-body placeholder:text-text-subtle"
        />

        <button
          type="submit"
          disabled={!canSend}
          aria-label={t("chat.input.send")}
          className="chat-input-send bg-gradient-primary text-text-on-primary inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-button px-4 font-semibold sm:px-5 cursor-pointer disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
        >
          <LuSend className="h-5 w-5 rtl:rotate-[-90deg]" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}

export default ChatInput;
