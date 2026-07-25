"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";

import { AppIcon, AuthShell, SurfaceCard } from "./mobile-ui";

function GoogleIcon() {
  return (
    <svg aria-hidden="true" className="h-5 w-5" viewBox="0 0 24 24">
      <path
        d="M21.6 12.2c0-.7-.1-1.3-.2-1.9H12v3.6h5.4a4.6 4.6 0 0 1-2 3v2.4h3.2c1.8-1.7 3-4.2 3-7.1Z"
        fill="#4285F4"
      />
      <path
        d="M12 22c2.7 0 5-0.9 6.6-2.5l-3.2-2.4c-.9.6-2 .9-3.4.9a6 6 0 0 1-5.6-4.1H3.1v2.5A10 10 0 0 0 12 22Z"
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

function LoadingSpinner({ className = "h-5 w-5" }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={`inline-block animate-spin rounded-full border-2 border-current/25 border-t-current ${className}`}
    />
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
    <AuthShell>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 hidden w-[55%] lg:block"
      >
        <div className="absolute -left-24 top-[18%] h-80 w-80 rounded-full bg-[#2f7bff]/12 blur-[110px]" />
        <div className="absolute bottom-[9%] left-[18%] h-64 w-64 rounded-full bg-[#35bd91]/10 blur-[100px]" />
        <div className="absolute left-[42%] top-[13%] h-44 w-44 rounded-full bg-[#7c3aed]/10 blur-[90px]" />
        <div className="absolute bottom-[27%] left-[7%] h-px w-56 rotate-[-12deg] bg-gradient-to-r from-transparent via-[#2f7bff]/55 to-transparent" />
      </div>

      {isSigningIn ? (
        <div
          aria-live="polite"
          className="absolute inset-0 z-20 grid place-items-center bg-[#07080b]/70 px-6 backdrop-blur-md"
          role="status"
        >
          <div className="flex items-center gap-3 rounded-2xl border border-[#303747] bg-[#101116]/95 px-5 py-4 shadow-[0_18px_50px_rgba(0,0,0,0.45)]">
            <LoadingSpinner className="h-5 w-5 text-[#2f7bff]" />
            <div>
              <p className="text-sm font-black text-white">Conectando...</p>
              <p className="mt-0.5 text-xs text-[#aeb6c7]">
                Abrindo sua conta Google
              </p>
            </div>
          </div>
        </div>
      ) : null}

      <div className="relative z-10 flex min-h-[calc(80dvh)] flex-col lg:justify-center">
        <div className="lg:grid lg:min-h-[420px] lg:grid-cols-[minmax(0,1fr)_1px_minmax(360px,420px)] lg:items-center lg:gap-x-16 xl:gap-x-24">
          <header className="pt-4 lg:flex lg:min-h-[280px] lg:flex-col lg:justify-center lg:pt-0">
            <div className="grid h-14 w-14 place-items-center rounded-2xl border border-[#214e9d] bg-[#0d1c3a] text-[#2f7bff] shadow-[0_0_34px_rgba(47,123,255,0.22)]">
              <AppIcon className="h-8 w-8" name="dumbbell" />
            </div>
            <h1 className="mt-6 text-[34px] font-black leading-9 tracking-[-0.08em] lg:text-[58px] lg:leading-[1.02]">
              Entre no seu
              <br />
              logbook.
            </h1>
            <p className="mt-3 max-w-[280px] text-[15px] leading-6 text-[#aeb6c7] lg:max-w-[420px] lg:text-[17px] lg:leading-7">
              Treinos rápidos, histórico claro e progressão sem fricção no meio
              da academia.
            </p>
            <div className="mt-8 hidden items-center gap-3 text-xs font-black uppercase tracking-[0.18em] text-[#626b7d] lg:flex">
              <span className="h-px w-12 bg-[#2f7bff]" />
              Progressão consistente, uma sessão por vez
            </div>
          </header>

          <div
            aria-hidden="true"
            className="hidden h-[360px] w-px bg-gradient-to-b from-transparent via-[#303747] to-transparent lg:block xl:h-[420px]"
          />

          <div className="mt-10 lg:mt-0">
            <SurfaceCard className="px-4 py-5 lg:px-6 lg:py-7">
              <p className="text-xs font-black uppercase tracking-[0.22em] text-[#2f7bff]">
                Acesso
              </p>
              <h2 className="mt-2 text-[22px] font-black leading-7 tracking-[-0.05em]">
                Continue com sua conta Google
              </h2>
              <p className="mt-2 text-sm leading-5 text-[#aeb6c7]">
                Use sua conta para acessar treinos, histórico e preferências.
              </p>

              <button
                aria-busy={isSigningIn}
                className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-md border border-[#2f7bff] bg-[#2f7bff] px-4 text-[15px] font-black text-white shadow-[0_12px_32px_rgba(47,123,255,0.25)] transition-colors transition-shadow hover:border-[#d8dce5] hover:bg-[#f8fafc] hover:text-[#101216] hover:shadow-[0_12px_32px_rgba(255,255,255,0.08)] active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
                disabled={isSigningIn}
                onClick={handleSignIn}
                type="button"
              >
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-white/80 bg-white">
                  {isSigningIn ? (
                    <LoadingSpinner className="h-4 w-4 text-[#2f7bff]" />
                  ) : (
                    <GoogleIcon />
                  )}
                </span>
                {isSigningIn ? "Conectando..." : "Continuar com Google"}
              </button>
            </SurfaceCard>
          </div>
        </div>
      </div>
    </AuthShell>
  );
}
