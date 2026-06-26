import { SearchIcon, MoreVerticalIcon, MessageCircleIcon } from "lucide-react";
import type { Contact } from "../types/chat";
import Avatar from "./Avatar";

interface SidebarProps {
  contacts: Contact[];
  activeId: number | null;
  search: string;
  onSearchChange: (value: string) => void;
  onSelectContact: (id: number) => void;
}

function Sidebar({
  contacts,
  activeId,
  search,
  onSearchChange,
  onSelectContact,
}: SidebarProps) {
  return (
    <div
      className={`
        shrink-0 flex flex-col border-r border-slate-700/60 bg-slate-800/40
        w-full md:w-80
        ${activeId !== null ? "hidden md:flex" : "flex"}
      `}
    >
      {/* Header */}
      <div className="p-4 border-b border-slate-700/60">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MessageCircleIcon className="w-6 h-6 text-cyan-400" />
            <span className="text-lg font-bold text-slate-100">Messages</span>
          </div>
          <button className="p-1.5 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors">
            <MoreVerticalIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Search */}
        <div className="relative">
          <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search conversations..."
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-lg py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-transparent"
          />
        </div>
      </div>

      {/* Contact List */}
      <div className="flex-1 overflow-y-auto">
        {contacts.map((contact) => (
          <button
            key={contact.id}
            onClick={() => onSelectContact(contact.id)}
            className={`w-full flex items-center gap-3 px-4 py-3 transition-colors text-left border-b border-slate-700/30 ${
              activeId === contact.id
                ? "bg-cyan-500/10 border-l-2 border-l-cyan-500"
                : "hover:bg-slate-700/30 border-l-2 border-l-transparent"
            }`}
          >
            <Avatar initials={contact.avatar} online={contact.online} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-slate-200 truncate">
                  {contact.name}
                </span>
                <span className="text-xs text-slate-500 shrink-0 ml-1">
                  {contact.time}
                </span>
              </div>
              <div className="flex items-center justify-between mt-0.5">
                <span className="text-xs text-slate-400 truncate">
                  {contact.lastMessage}
                </span>
                {contact.unread > 0 && (
                  <span className="ml-1 shrink-0 w-5 h-5 rounded-full bg-cyan-500 text-white text-xs flex items-center justify-center font-medium">
                    {contact.unread}
                  </span>
                )}
              </div>
            </div>
          </button>
        ))}
      </div>

      {/* Footer - Current User */}
      <div className="h-18.25 px-4 border-t border-slate-700/60 flex items-center gap-3">
        <Avatar initials="ME" online={true} />
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-slate-200">You</p>
          <p className="text-xs text-emerald-400">Active now</p>
        </div>
      </div>
    </div>
  );
}

export default Sidebar;
