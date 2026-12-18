import { Suspense } from "react";
import { AppPreview } from "@/components/AppPreview";
import { SignInPanel } from "@/components/SignInPanel";
import { SplitScreen } from "@/components/SplitScreen";
import { Logo } from "@/components/ui/Logo";
import { Swoosh } from "@/components/ui/Swoosh";

// 1 · Welcome (sign up and log in)
export default function WelcomePage() {
  return (
    <SplitScreen
      aside={
        <>
          <Logo width={150} priority />
          <h1 className="mt-12 font-display text-hero leading-[1.05] font-extrabold tracking-[-0.8px] text-balance">
            Less saving. More <Swoosh>applying.</Swoosh>
          </h1>
          <p className="mt-6 text-lg leading-normal text-pretty text-muted">
            Share or paste any scholarship, internship or job you find. Oya Apply keeps the deadline and emails
            you before it closes.
          </p>
          <AppPreview className="mt-8" />
        </>
      }
    >
      <div className="mt-auto flex flex-col gap-3 pt-8 lg:mt-0 lg:pt-0">
        <Suspense fallback={<div className="min-h-[14rem]" aria-busy="true" />}>
          <SignInPanel appUrl={process.env.APP_URL ?? ""} />
        </Suspense>
        <p className="mt-1 text-center text-muted">Free to use.</p>
      </div>
    </SplitScreen>
  );
}
