"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { cn } from "./mobile-ui";

export function LogoutButton({ className }: { className?: string }) {
  const router = useRouter();
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleLogout() {
    setIsLoggingOut(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      router.replace("/");
      router.refresh();
    } catch {
      setError("Nao foi possivel sair agora.");
      setIsLoggingOut(false);
    }
  }

  return (
    <div className="mt-5">
      <button
        className={cn(
          "flex h-12 w-full items-center justify-center rounded border border-[#30323a] bg-[#111216] text-sm font-black uppercase text-[#ff8b8b] transition active:scale-[0.99] disabled:cursor-wait disabled:opacity-70",
          className,
        )}
        disabled={isLoggingOut}
        onClick={handleLogout}
        type="button"
      >
        {isLoggingOut ? "Saindo..." : "Sair"}
      </button>
      {error ? (
        <p className="mt-2 text-center text-xs font-semibold text-[#ff8b8b]">
          {error}
        </p>
      ) : null}
    </div>
  );
}
