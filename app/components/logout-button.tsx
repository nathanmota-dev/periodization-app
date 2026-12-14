"use client";

import { LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { buttonClass, Notice } from "./ui";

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
      setError("Não foi possível sair agora. Tente de novo.");
      setIsLoggingOut(false);
    }
  }

  return (
    <div className={className}>
      <button
        className={buttonClass({ className: "w-full", variant: "secondary" })}
        disabled={isLoggingOut}
        onClick={handleLogout}
        type="button"
      >
        <LogOut strokeWidth={1.75} />
        {isLoggingOut ? "Saindo..." : "Sair da conta"}
      </button>
      {error ? <Notice className="mt-3">{error}</Notice> : null}
    </div>
  );
}
