// Mobile-first page frame: one column, max ~28rem wide, full dynamic viewport height.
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
    <Tag className={`mx-auto flex min-h-dvh w-full max-w-md flex-col bg-bg text-ink ${className}`}>
      {children}
    </Tag>
  );
}
