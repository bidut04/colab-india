import React from "react";
import classNames from "classnames";

export default function ChatMessage({ from = "other", content, emoji = false }) {
  const isMe = from === "me";

  return (
    <div
      className={classNames("flex", {
        "justify-end": isMe,
        "justify-start": !isMe,
      })}
    >
      <div
        className={classNames(
          "rounded-xl px-4 py-2 max-w-xs text-sm break-words",
          {
            "bg-blue-600 text-white": isMe && !emoji,
            "bg-yellow-200 text-black": !isMe && !emoji,
            "text-4xl": emoji,
            "bg-transparent": emoji,
          }
        )}
      >
        {content}
      </div>
    </div>
  );
}
