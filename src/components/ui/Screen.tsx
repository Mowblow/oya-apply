// Mobile-first page frame: full width, centred 480px column, full dynamic viewport height.
export function Screen({
  children,
  className = "",
  as: Tag = "main",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "main" | "div";
}) {
  return (
    <Tag className={`mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-bg text-ink ${className}`}>
      {children}
    </Tag>
  );
}
