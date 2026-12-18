// Loading state for list screens: same layout, quiet blocks.
export function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6 pt-2">
      <div className="h-8 w-1/2 rounded-lg bg-surface" />
      <div className="min-h-[20dvh] rounded-card bg-surface" />
      <div className="min-h-[28dvh] rounded-card bg-surface" />
    </div>
  );
}
