"use client";

import { Suspense, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth/client";
import { APP_NAME, ROUTES } from "@/lib/config/app";
import { ArrowRightIcon } from "@/components/landing/EditorialIcons";
import { GoogleBadgeIcon } from "@/components/app/AppIcons";

function SignUpFormInner() {
  const searchParams = useSearchParams();
  const wantsPro = searchParams.get("plan") === "pro";
  const { data: session, isPending: sessionLoading } = authClient.useSession();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionLoading && session?.user) {
      window.location.replace(
        wantsPro ? `${ROUTES.dashboard}?requestPro=1` : ROUTES.dashboard
      );
    }
  }, [sessionLoading, session?.user, wantsPro]);

  if (session?.user) {
    return (
      <div className="w-full max-w-[440px] border border-[#0E0E0E] bg-[#FDFDFB] p-8 text-center font-mono text-[11px] tracking-[0.16em] text-[#52524E] uppercase">
        ALREADY SIGNED IN &bull; OPENING WORKSPACE...
      </div>
    );
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!fullName.trim() || !email.trim() || password.length < 8) {
      setErrorMessage(
        "Enter your full name, a valid email, and a password of at least 8 characters."
      );
      return;
    }

    setLoading(true);
    try {
      const { error } = await authClient.signUp.email({
        name: fullName.trim(),
        email: email.trim(),
        password,
      });

      if (error) {
        setErrorMessage(error.message || "Could not create your account.");
        setLoading(false);
        return;
      }

      // Full page load initializes Neon Realtime cleanly with the new session
      window.location.assign(
        wantsPro ? `${ROUTES.dashboard}?requestPro=1` : ROUTES.dashboard
      );
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Unable to register right now."
      );
      setLoading(false);
    }
  };

  const handleGoogleSignUp = async () => {
    setErrorMessage(null);
    setGoogleLoading(true);
    try {
      const { error } = await authClient.signIn.social({
        provider: "google",
        callbackURL: wantsPro
          ? `${ROUTES.dashboard}?requestPro=1`
          : ROUTES.dashboard,
      });
      if (error) {
        setErrorMessage(error.message || "Google sign-up could not be started.");
        setGoogleLoading(false);
      }
    } catch (err) {
      setErrorMessage(
        err instanceof Error ? err.message : "Google sign-up failed."
      );
      setGoogleLoading(false);
    }
  };

  return (
    <div className="w-full max-w-[440px] border border-[#0E0E0E] bg-[#FDFDFB] shadow-[0_24px_54px_-24px_rgba(14,14,14,0.28)]">
      <div className="border-b border-[#0E0E0E]/12 bg-[#0E0E0E] px-5 py-4 text-[#F5F5F2] sm:px-6">
        <p className="font-mono text-[9.5px] tracking-[0.18em] text-[#BDBDB5] uppercase">
          {wantsPro
            ? `${APP_NAME} • FREE PRO (ADMIN APPROVAL)`
            : `${APP_NAME} • FREE FOREVER`}
        </p>
        <h1 className="mt-1 text-[18px] font-bold tracking-[0.12em] uppercase sm:text-[20px]">
          CREATE YOUR WORKSPACE
        </h1>
      </div>

      <div className="p-5 sm:p-8">
        {errorMessage && (
          <div
            role="alert"
            className="mb-5 border border-[#991b1b] bg-[#991b1b]/10 px-3.5 py-2.5 text-[12.5px] text-[#991b1b]"
          >
            {errorMessage}
          </div>
        )}

        <button
          type="button"
          disabled={loading || googleLoading}
          onClick={handleGoogleSignUp}
          className="flex w-full items-center justify-center gap-3 border border-[#0E0E0E] bg-white px-4 py-3 text-[11px] font-semibold tracking-[0.16em] text-[#0E0E0E] uppercase transition-colors hover:bg-[#EFEFEB] disabled:opacity-55"
        >
          <GoogleBadgeIcon />
          <span>
            {googleLoading ? "REDIRECTING TO GOOGLE..." : "CONTINUE WITH GOOGLE"}
          </span>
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
              required
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Alex Morgan"
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[16px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E] sm:text-[13.5px]"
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
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[16px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E] sm:text-[13.5px]"
            />
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block font-mono text-[10px] tracking-[0.16em] text-[#52524E] uppercase"
            >
              PASSWORD (MIN 8 CHARS)
            </label>
            <input
              id="signup-password"
              type="password"
              required
              minLength={8}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="mt-1.5 w-full border border-[#0E0E0E]/25 bg-white px-3.5 py-2.5 text-[16px] text-[#0E0E0E] outline-none focus:border-[#0E0E0E] sm:text-[13.5px]"
            />
          </div>

          <button
            type="submit"
            disabled={loading || googleLoading}
            className="flex w-full items-center justify-center gap-2 bg-[#0E0E0E] px-5 py-3.5 text-[11px] font-semibold tracking-[0.18em] text-[#F5F5F2] uppercase transition-colors hover:bg-[#2A2A27] disabled:opacity-55"
          >
            <span>
              {loading
                ? "CREATING ACCOUNT..."
                : wantsPro
                  ? "SIGN UP & REQUEST PRO"
                  : "START BUILDING FREE"}
            </span>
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
        <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-3 px-4 py-3.5 sm:px-8 sm:py-4">
          <Link
            href={ROUTES.home}
            className="whitespace-nowrap text-[17px] font-bold tracking-[0.18em] text-[#0E0E0E] uppercase sm:text-[20px] sm:tracking-[0.22em]"
          >
            {APP_NAME}
          </Link>
          <Link
            href={ROUTES.signIn}
            className="whitespace-nowrap border-b border-[#0E0E0E] pb-0.5 font-mono text-[10px] font-semibold tracking-[0.12em] uppercase sm:text-[10.5px] sm:tracking-[0.14em]"
          >
            SIGN IN →
          </Link>
        </div>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-8 sm:py-12">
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
