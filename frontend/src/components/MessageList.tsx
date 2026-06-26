import { useRef, useEffect } from "react";
import { CheckCheck } from "lucide-react";
import type { Contact, Message } from "../types/chat";
import Avatar from "./Avatar";

interface MessageListProps {
  messages: Message[];
  contact: Contact;
}

function MessageList({ messages, contact }: MessageListProps) {
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  return (
    <div className="flex-1 overflow-y-auto px-4 md:px-6 py-4 space-y-3">
      {messages.map((msg) => (
        <div
          key={msg.id}
          className={`flex ${msg.fromMe ? "justify-end" : "justify-start"}`}
        >
          {!msg.fromMe && (
            <div className="mr-2 mt-1">
              <Avatar initials={contact.avatar} size="sm" />
            </div>
          )}
          <div className="max-w-[75%] md:max-w-md lg:max-w-lg">
            <div
              className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                msg.fromMe
                  ? "bg-cyan-500 text-white rounded-br-sm"
                  : "bg-slate-700/70 text-slate-200 rounded-bl-sm"
              }`}
            >
              {msg.text}
            </div>
            <div
              className={`flex items-center gap-1 mt-1 ${msg.fromMe ? "justify-end" : "justify-start"}`}
            >
              <span className="text-xs text-slate-500">{msg.time}</span>
              {msg.fromMe && (
                <CheckCheck className="w-3.5 h-3.5 text-cyan-400" />
              )}
            </div>
          </div>
        </div>
      ))}
      <div ref={bottomRef} />
    </div>
  );
}

export default MessageList;
