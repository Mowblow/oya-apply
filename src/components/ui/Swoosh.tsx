// The brand's green hand-drawn underline under one word of a headline.
export function Swoosh({ children, thick = false }: { children: React.ReactNode; thick?: boolean }) {
  return (
    <span className="relative whitespace-nowrap">
      {children}
      <svg
        aria-hidden="true"
        viewBox="0 0 200 20"
        preserveAspectRatio="none"
        className={`absolute -left-[2%] w-full overflow-visible ${thick ? "-bottom-2.5 h-3" : "-bottom-3 h-3.5"}`}
      >
        <path
          d="M4 13 C 60 2, 120 19, 196 6"
          fill="none"
          className="stroke-swoosh"
          strokeWidth={thick ? 7 : 6}
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}
