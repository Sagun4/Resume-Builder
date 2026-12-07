"use client";

import { Suspense, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { useMockWorkspace } from "@/lib/store/mock-workspace";
import { ArrowRightIcon } from "@/components/landing/EditorialIcons";
import { GoogleBadgeIcon } from "@/components/app/AppIcons";

function SignUpFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { updateUserProfile, setPlan } = useMockWorkspace();
  const wantsPro = searchParams.get("plan") === "pro";

  const [fullName, setFullName] = useState("Elena Vance");
  const [email, setEmail] = useState("elena.vance@domain.com");
  const [password, setPassword] = useState("••••••••••••");

  const completeSignUp = () => {
    updateUserProfile({
      fullName: fullName.trim() || "Elena Vance",
      email: email.trim() || "elena.vance@domain.com",
    });
    if (wantsPro) {
      setPlan("pro");
    }
    router.push(ROUTES.dashboard);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    completeSignUp();
  };

  return (
    <div className="w-full max-w-[440px] border border-[#0E0E0E] bg-[#FDFDFB] shadow-[0_24px_54px_-24px_rgba(14,14,14,0.28)]">
      <div className="border-b border-[#0E0E0E]/12 bg-[#0E0E0E] px-6 py-4 text-[#F5F5F2]">
        <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#BDBDB5] uppercase">
          {wantsPro
            ? "PROTOTYPE MODE • PRO DEMO SELECTED"
            : "PROTOTYPE MODE • FREE FOREVER"}
        </p>
        <h1 className="mt-1 text-[20px] font-bold tracking-[0.12em] uppercase">
          CREATE YOUR WORKSPACE
        </h1>
      </div>

      <div className="p-6 sm:p-8">
        <button
          type="button"
          onClick={completeSignUp}
          className="flex w-full items-center justify-center gap-3 border border-[#0E0E0E] bg-white px-4 py-3 text-[11px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase transition-colors hover:bg-[#EFEFEB]"
        >
          <GoogleBadgeIcon />
          <span>CONTINUE WITH GOOGLE (DEMO)</span>
        </button>

        <div className="my-6 flex items-center gap-3">
          <div className="h-[1px] flex-1 bg-[#0E0E0E]/15" />
          <span className="font-mono text-[9.5px] tracking-[0.16em] text-[#767670] uppercase">
            OR REGISTER
          </span>
          <div className="h-[1px] flex-1 bg-[#0E0E0E]/15" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="signup-name"
              className="block font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase"
            >
              FULL NAME
            </label>
            <input
              id="signup-name"
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase"
            >
              EMAIL ADDRESS
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase"
            >
              PASSWORD
            </label>
            <input
              id="signup-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[13.5px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E]"
            />
          </div>

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-5 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27]"
          >
            <span>{wantsPro ? "LAUNCH PRO DEMO WORKSPACE" : "START BUILDING FREE"}</span>
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </button>
        </form>

        <p className="mt-6 text-center text-[12px] text-[#52524E]">
          Already have an account?{" "}
          <Link
            href={ROUTES.signIn}
            className="border-b border-[#0E0E0E] font-semibold text-[#0E0E0E]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#EAEAE6] text-[#0E0E0E]">
      <header className="border-b border-[#0E0E0E]/12 bg-[#EAEAE6]">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-4 sm:px-8">
          <Link
            href={ROUTES.home}
            className="text-[20px] font-bold tracking-[0.22em] text-[#0E0E0E] uppercase"
          >
            {APP_NAME}
          </Link>
          <Link
            href={ROUTES.dashboard}
            className="border-b border-[#0E0E0E] pb-0.5 font-mono text-[10.5px] font-semibold tracking-[0.14em] uppercase"
          >
            OPEN DASHBOARD →
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <Suspense
          fallback={
            <div className="h-[460px] w-full max-w-[440px] border border-[#0E0E0E]/20 bg-[#FDFDFB]" />
          }
        >
          <SignUpFormInner />
        </Suspense>
      </main>
    </div>
  );
}
