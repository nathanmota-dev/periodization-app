"use client";

import { signIn } from "next-auth/react";
import { useState } from "react";

import { BrandMark } from "./app-shell";
import { Plate } from "./plate";
import { Spinner } from "./ui";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="size-5" viewBox="0 0 24 24">
      <path
        d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.4h3.2c1.8-1.7 3-4.2 3-7.1Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-.9 6.6-2.5l-3.2-2.4c-.9.6-2 .9-3.4.9a6 6 0 0 1-5.6-4.1H3.1v2.5A10 10 0 0 0 12 22Z"
        fill="#34A853"
      />
      <path
        d="M6.4 13.9a6 6 0 0 1 0-3.8V7.6H3.1a10 10 0 0 0 0 8.8l3.3-2.5Z"
        fill="#FBBC05"
      />
      <path
        d="M12 6c1.5 0 2.8.5 3.8 1.5l2.9-2.9A9.7 9.7 0 0 0 12 2a10 10 0 0 0-8.9 5.6l3.3 2.5A6 6 0 0 1 12 6Z"
        fill="#EA4335"
      />
    </svg>
  );
}

export function Login() {
  const [isSigningIn, setIsSigningIn] = useState(false);

  async function handleSignIn() {
    setIsSigningIn(true);

    try {
      const result = await signIn("google", { callbackUrl: "/dashboard" });

      // With the default redirect flow, NextAuth starts navigating before the
      // promise resolves. Keep the loading state visible during that handoff.
      if (result?.error) {
        setIsSigningIn(false);
      }
    } catch {
      setIsSigningIn(false);
    }
  }

  return (
    <main className="relative flex min-h-dvh flex-col justify-end overflow-hidden lg:justify-center">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-[54dvh] lg:inset-y-0 lg:right-0 lg:left-auto lg:h-auto lg:w-[56%]"
      >
        <Plate
          className="absolute! -top-[18%] -right-[26%] w-[88vw] max-w-[560px] lg:top-[-14%] lg:right-[-12%] lg:w-[44vw] lg:max-w-[760px]"
          color="yellow"
          engraving="15 kg"
          roll
        />
        <Plate
          className="absolute! -top-[10%] -left-[30%] w-[74vw] max-w-[460px] lg:top-[4%] lg:left-[2%] lg:w-[27vw] lg:max-w-[460px]"
          color="blue"
          engraving="20 kg"
          roll
        />
        <Plate
          className="absolute! top-[34%] left-[24%] w-[62vw] max-w-[400px] lg:top-auto lg:bottom-[-16%] lg:left-[18%] lg:w-[36vw] lg:max-w-[620px]"
          color="red"
          engraving="25 kg"
          roll
        />
      </div>

      <div className="relative bg-linear-to-t from-bg from-78% to-transparent px-6 pt-28 pb-[calc(2.5rem+env(safe-area-inset-bottom))] lg:bg-none lg:px-[7vw] lg:py-0">
        <div className="lg:max-w-[540px]">
          <p className="flex items-center gap-3 text-[17px] font-bold tracking-[-0.02em] [font-stretch:110%]">
            <BrandMark className="h-7" />
            Periodization
          </p>
          <h1 className="type-display mt-6">Cada série conta. Anote todas.</h1>
          <p className="mt-4 max-w-[38ch] text-[17px] text-chalk-2">
            Abra o treino, veja o que você fez da última vez e supere.
          </p>

          <button
            aria-busy={isSigningIn}
            className="mt-8 inline-flex h-14 w-full items-center justify-center gap-3 rounded-full bg-chalk px-8 text-base font-semibold text-bg transition hover:bg-white active:scale-[0.98] disabled:cursor-wait disabled:opacity-80 sm:w-auto"
            disabled={isSigningIn}
            onClick={handleSignIn}
            type="button"
          >
            {isSigningIn ? <Spinner /> : <GoogleIcon />}
            <span aria-live="polite">
              {isSigningIn ? "Abrindo o Google" : "Continuar com Google"}
            </span>
          </button>
        </div>
      </div>
    </main>
  );
}
