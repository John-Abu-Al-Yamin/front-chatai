import MessageBubble from "./MessageBubble";

/**
 * Displays a customer message bubble while preserving original text direction.
 */
function UserMessage({ content, isFailed = false }) {
  return (
    <div className="message-row-user flex w-full flex-col items-end gap-1 self-end">
      <MessageBubble variant="user" dir="auto">
        {content}
      </MessageBubble>
      {isFailed ? (
        <span className="px-1 text-2xs font-medium text-danger">
          Message not delivered
        </span>
      ) : null}
    </div>
  );
}

export default UserMessage;
