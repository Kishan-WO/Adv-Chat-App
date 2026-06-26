import { SendIcon, PaperclipIcon, SmileIcon } from "lucide-react";

interface MessageInputProps {
  value: string;
  onChange: (value: string) => void;
  onSend: () => void;
}

function MessageInput({ value, onChange, onSend }: MessageInputProps) {
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") onSend();
  };

  return (
    <div className="h-18.25 px-4 md:px-6 border-t border-slate-700/60 bg-slate-800/40 shrink-0 flex items-center">
      <div className="flex items-center gap-2 md:gap-3 w-full">
        <button className="p-2 text-slate-400 hover:text-cyan-400 transition-colors shrink-0">
          <PaperclipIcon className="w-5 h-5" />
        </button>

        <div className="flex-1">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Type a message..."
            className="w-full bg-slate-700/50 border border-slate-600/50 rounded-xl py-2.5 px-4 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-cyan-500 focus:border-transparent"
          />
        </div>

        <button className="hidden md:block p-2 text-slate-400 hover:text-cyan-400 transition-colors shrink-0">
          <SmileIcon className="w-5 h-5" />
        </button>

        <button
          onClick={onSend}
          disabled={!value.trim()}
          className="p-2.5 rounded-xl bg-cyan-500 text-white hover:bg-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shrink-0"
        >
          <SendIcon className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

export default MessageInput;
