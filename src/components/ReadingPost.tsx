// Shown while Gemini reads the post.
export function ReadingPost() {
  return (
    <div className="flex flex-1 flex-col justify-center gap-3 px-4">
      <div role="status" className="font-display text-[30px] leading-[1.1] font-extrabold tracking-[-0.4px]">
        Reading the post…
      </div>
      <ul className="mt-2 flex flex-col gap-2 text-[17px]">
        {["Finding the name and deadline", "Checking who can apply", "Listing what you need"].map((t) => (
          <li key={t} className="flex items-center gap-2 text-muted">
            <span aria-hidden="true" className="size-3.5 animate-spin rounded-full border-2 border-line border-t-accent" />
            {t}
          </li>
        ))}
      </ul>
      <p className="mt-4 text-muted">This usually takes a few seconds.</p>
    </div>
  );
}
