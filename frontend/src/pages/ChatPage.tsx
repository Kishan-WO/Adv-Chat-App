import { useState } from "react";
import { MessageCircleIcon } from "lucide-react";
import { CONTACTS, MESSAGES } from "../data.ts";
import type { Message } from "../types/chat.ts";
import Sidebar from "../components/Sidebar";
import ChatHeader from "../components/ChatHeader";
import MessageList from "../components/MessageList";
import MessageInput from "../components/MessageInput";

function ChatPage() {
  const [activeId, setActiveId] = useState<number | null>(null);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Record<number, Message[]>>(MESSAGES);
  const [search, setSearch] = useState("");

  const activeContact = CONTACTS.find((c) => c.id === activeId);
  const activeMessages = activeId ? (messages[activeId] ?? []) : [];

  const filteredContacts = CONTACTS.filter((c) =>
    c.name.toLowerCase().includes(search.toLowerCase()),
  );

  const sendMessage = () => {
    if (!activeId || !input.trim()) return;
    const newMsg: Message = {
      id: Date.now(),
      text: input.trim(),
      fromMe: true,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setMessages((prev) => ({
      ...prev,
      [activeId]: [...(prev[activeId] ?? []), newMsg],
    }));
    setInput("");
  };

  return (
    <div className="fixed inset-0 flex bg-slate-900 overflow-hidden">
      {/* Sidebar */}
      <Sidebar
        contacts={filteredContacts}
        activeId={activeId}
        search={search}
        onSearchChange={setSearch}
        onSelectContact={setActiveId}
      />

      {/* Chat Area */}
      <div
        className={`flex-1 flex-col min-w-0 ${activeId !== null ? "flex" : "hidden md:flex"}`}
      >
        {activeContact ? (
          <>
            <ChatHeader
              contact={activeContact}
              onBack={() => setActiveId(null)}
            />
            <MessageList messages={activeMessages} contact={activeContact} />
            <MessageInput
              value={input}
              onChange={setInput}
              onSend={sendMessage}
            />
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
            <MessageCircleIcon className="w-16 h-16 text-slate-600 mb-4" />
            <h3 className="text-lg font-semibold text-slate-400 mb-1">
              No conversation selected
            </h3>
            <p className="text-sm text-slate-500">
              Pick a contact from the left to start chatting
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default ChatPage;
