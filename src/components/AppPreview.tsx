// A sample saved opportunity, shown on the welcome screen (and beside onboarding on big screens).
export function AppPreview({ className = "" }: { className?: string }) {
  return (
    <section aria-label="Example" className={`rounded-card bg-surface p-4 ${className}`}>
      <h2 className="mb-3 text-base font-bold text-muted">What a saved opportunity looks like</h2>
      <div className="flex items-center gap-3 rounded-xl bg-card p-3">
        <div className="flex size-[72px] shrink-0 flex-col items-center justify-center rounded-lg bg-urgent text-center text-on-fill">
          <span className="font-display text-2xl leading-none font-extrabold">2</span>
          <span className="text-[1rem] leading-tight font-bold">days left</span>
        </div>
        <div className="min-w-0">
          <div className="leading-[1.3] font-bold">Bright Futures Undergraduate Scholarship</div>
          <div className="mt-0.5 text-muted">Reminder emails Wed and Thu, 9am</div>
        </div>
      </div>
    </section>
  );
}
