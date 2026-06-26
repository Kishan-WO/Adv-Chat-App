interface AvatarProps {
  initials: string;
  online?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizes = {
  sm: "w-8 h-8 text-xs",
  md: "w-10 h-10 text-sm",
  lg: "w-11 h-11 text-sm",
};

function Avatar({ initials, online, size = "md" }: AvatarProps) {
  return (
    <div className="relative shrink-0">
      <div
        className={`${sizes[size]} rounded-full bg-linear-to-br from-cyan-500 to-cyan-700 flex items-center justify-center font-semibold text-white`}
      >
        {initials}
      </div>
      {online !== undefined && (
        <span
          className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full border-2 border-slate-900 ${
            online ? "bg-emerald-400" : "bg-slate-500"
          }`}
        />
      )}
    </div>
  );
}

export default Avatar;
