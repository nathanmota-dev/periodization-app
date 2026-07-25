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

export function Login() {
  const [isSigningIn, setIsSigningIn] = useState(false);

  async function handleSignIn() {
    setIsSigningIn(true);

    try {
      await signIn("google", { callbackUrl: "/dashboard" });
    } finally {
      setIsSigningIn(false);
    }
  }

  return (
    <AuthShell>
      <div className="relative z-10 flex min-h-[calc(100dvh-56px)] flex-col lg:justify-center">
        <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_420px] lg:items-center lg:gap-24">
          <header className="pt-4 lg:pt-0">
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

        <SurfaceCard className="mt-10 px-4 py-5 lg:mt-0 lg:px-6 lg:py-7">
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
            className="mt-6 flex h-12 w-full items-center justify-center gap-3 rounded-md border border-[#d8dce5] bg-[#f8fafc] px-4 text-[15px] font-black text-[#101216] shadow-[0_12px_32px_rgba(255,255,255,0.08)] transition active:scale-[0.99] disabled:cursor-wait disabled:opacity-70"
            disabled={isSigningIn}
            onClick={handleSignIn}
            type="button"
          >
            <GoogleIcon />
            {isSigningIn ? "Conectando..." : "Continuar com Google"}
          </button>
        </SurfaceCard>
        </div>

        <div className="mt-auto pb-1 pt-8 text-center text-xs font-semibold uppercase tracking-[0.18em] text-[#626b7d] lg:mt-16">
          Periodization Logbook
        </div>
      </div>
    </AuthShell>
  );
}
