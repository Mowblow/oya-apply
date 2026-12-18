export function FullPost({ text, sourceType }: { text: string | null; sourceType: string }) {
  if (!text) return null;
  if (sourceType === "screenshot")
    return <p className="text-muted">Saved from screenshots, so there’s no text to show.</p>;
  return (
    <details className="group">
      <summary className="flex min-h-11 cursor-pointer items-center font-bold text-ink underline hover:text-accent-press">
        <span className="group-open:hidden">Read the full post</span>
        <span className="hidden group-open:inline">Hide the full post</span>
      </summary>
      <div className="mt-2 rounded-xl bg-surface p-3 leading-normal break-words whitespace-pre-wrap">{text}</div>
    </details>
  );
}
