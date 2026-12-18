// Full-width page frame for screens without the app sidebar (welcome, onboarding, email setup):
// grows with its content from a full dynamic-viewport height. Pages add their own padding.
export function Screen({
  children,
  className = "",
  as: Tag = "main",
}: {
  children: React.ReactNode;
  className?: string;
  as?: "main" | "div";
}) {
  return <Tag className={`flex min-h-dvh w-full flex-col bg-bg text-ink ${className}`}>{children}</Tag>;
}
