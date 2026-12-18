import { BottomNav } from "./BottomNav";
import { Sidebar, type NavItem } from "./Sidebar";

// Frame for signed-in screens. Under 768px: one full-width column, plus the fixed bottom nav on
// the tab screens. From 768px: a sidebar on the left and the content filling the rest (centred
// once it passes 88rem, so ultra-wide screens don't stretch lines and lists across the room).
export function AppShell({
  current,
  bottomNav = false,
  padded = true,
  tone = "bg",
  className = "",
  children,
}: {
  current?: NavItem;
  bottomNav?: boolean;
  padded?: boolean;
  tone?: "bg" | "surface";
  className?: string;
  children: React.ReactNode;
}) {
  const pad = padded ? `px-page pt-4 md:pt-8 ${bottomNav ? "pb-28 md:pb-12" : "pb-8 md:pb-12"}` : "";
  return (
    <div className="min-h-dvh bg-bg text-ink md:grid md:grid-cols-[clamp(14.5rem,18vw,17rem)_minmax(0,1fr)]">
      <Sidebar current={current} />
      <main className={`flex min-h-dvh min-w-0 flex-col ${tone === "surface" ? "bg-surface" : ""} ${pad}`}>
        <div className={`mx-auto flex w-full max-w-[88rem] flex-1 flex-col ${className}`}>{children}</div>
      </main>
      {bottomNav && (current === "tracker" || current === "applied") && <BottomNav current={current} />}
    </div>
  );
}
