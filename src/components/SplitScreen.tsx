import { Screen } from "./ui/Screen";

// Welcome, onboarding and email setup. Phones: one column (headline, then the form, whose
// buttons sit at the bottom via mt-auto). 1024px+: two parts side by side, headline and app
// preview on the left, the form on the right. Long forms keep the left part in view (sticky).
export function SplitScreen({
  aside,
  children,
  longForm = false,
}: {
  aside: React.ReactNode;
  children: React.ReactNode;
  longForm?: boolean;
}) {
  return (
    <Screen
      className={`px-page pt-[clamp(2rem,6dvh,4rem)] pb-8 lg:grid lg:grid-cols-2 lg:gap-x-[clamp(3rem,6vw,8rem)] lg:py-12 ${
        longForm ? "lg:items-start" : "lg:items-center"
      }`}
    >
      <div className={`flex flex-col ${longForm ? "lg:sticky lg:top-12" : ""}`}>{aside}</div>
      <div className="flex flex-1 flex-col lg:flex-none">{children}</div>
    </Screen>
  );
}
