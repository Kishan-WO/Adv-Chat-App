import { PhoneIcon, VideoIcon, MoreVerticalIcon } from "lucide-react";
import type { Contact } from "../types/chat";
import Avatar from "./Avatar";

interface ChatHeaderProps {
  contact: Contact;
  onBack: () => void;
}

function ChatHeader({ contact, onBack }: ChatHeaderProps) {
  return (
    <div className="flex items-center justify-between px-4 md:px-6 py-4 border-b border-slate-700/60 bg-slate-800/40 shrink-0">
      <div className="flex items-center gap-3">
        {/* Back button — mobile only */}
        <button
          onClick={onBack}
          className="md:hidden p-1.5 -ml-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="w-5 h-5"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 19l-7-7 7-7"
            />
          </svg>
        </button>

        <Avatar initials={contact.avatar} online={contact.online} size="lg" />
        <div>
          <h2 className="text-sm font-semibold text-slate-100">
            {contact.name}
          </h2>
          <p
            className={`text-xs ${contact.online ? "text-emerald-400" : "text-slate-500"}`}
          >
            {contact.online ? "Online" : "Offline"}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-1">
        <button className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-700/50 transition-colors">
          <PhoneIcon className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg text-slate-400 hover:text-cyan-400 hover:bg-slate-700/50 transition-colors">
          <VideoIcon className="w-5 h-5" />
        </button>
        <button className="p-2 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-700/50 transition-colors">
          <MoreVerticalIcon className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

export default ChatHeader;
