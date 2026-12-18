// Loading state for list screens: same layout, quiet blocks.
export function ListSkeleton() {
  return (
    <div aria-busy="true" aria-label="Loading" className="flex flex-col gap-6 pt-2">
      <div className="h-8 w-40 rounded-lg bg-surface" />
      <div className="h-40 rounded-card bg-surface" />
      <div className="h-56 rounded-card bg-surface" />
    </div>
  );
}
