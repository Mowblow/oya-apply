import { Suspense } from "react";
import { AppPreview, ProductShowcase } from "@/components/AppPreview";
import { SignInPanel } from "@/components/SignInPanel";
import { Logo } from "@/components/ui/Logo";
import { Screen } from "@/components/ui/Screen";
import { Swoosh } from "@/components/ui/Swoosh";

// 1 · Welcome (sign up and log in)
// Phones: one clean column, sign-in at the bottom in thumb reach.
// 1024px+: a landing page. Logo bar, then the pitch and sign-in on the left and a product
// shot of the tracker on the right.
export default function WelcomePage() {
  return (
    <Screen className="px-page">
      <div className="mx-auto flex w-full max-w-[88rem] flex-1 flex-col">
        <header className="flex min-h-16 items-center pt-[clamp(1.5rem,4dvh,2.5rem)]">
          <Logo width={150} priority />
        </header>

        <div className="flex flex-1 flex-col pb-8 lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:items-center lg:gap-x-[clamp(3rem,6vw,7rem)] lg:py-12">
          <div className="flex flex-1 flex-col lg:flex-none">
            <h1 className="mt-[clamp(2rem,6dvh,3.5rem)] font-display text-hero leading-[1.05] font-extrabold tracking-[-0.8px] text-balance lg:mt-0">
              Less saving. More <Swoosh>applying.</Swoosh>
            </h1>
            <p className="mt-6 text-lg leading-normal text-pretty text-muted">
              Share or paste any scholarship, internship or job you find. Oya
              Apply keeps the deadline and emails you before it closes.
            </p>

            <AppPreview className="mt-8 lg:hidden" />

            <div
              id="sign-in"
              className="mt-auto flex flex-col gap-3 pt-8 lg:mt-10 lg:max-w-[28rem] lg:pt-0"
            >
              <Suspense
                fallback={<div className="min-h-[14rem]" aria-busy="true" />}
              >
                <SignInPanel appUrl={process.env.APP_URL ?? ""} />
              </Suspense>
              <p className="mt-1 text-center text-muted lg:text-left">
                Free to use.
              </p>
            </div>
          </div>

          <ProductShowcase className="hidden lg:block" />
        </div>
      </div>
    </Screen>
  );
}
