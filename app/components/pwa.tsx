"use client";

import { Download } from "lucide-react";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";

import { buttonClass } from "./ui";

type InstallPrompt = Event & { prompt(): Promise<unknown> };
const InstallAppContext = createContext<(() => void) | null>(null);
const enabled = process.env.NODE_ENV === "production";
const standaloneQuery = "(display-mode: standalone)";

export function PwaProvider({ children }: { children: ReactNode }) {
  const [prompt, setPrompt] = useState<InstallPrompt | null>(null);

  useEffect(() => {
    if (!enabled || !("serviceWorker" in navigator)) return;

    function onInstallPrompt(event: Event) {
      event.preventDefault();
      setPrompt(event as InstallPrompt);
    }

    function onAppInstalled() {
      setPrompt(null);
    }

    window.addEventListener("beforeinstallprompt", onInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);
    void navigator.serviceWorker.register("/sw.js").catch((error: unknown) => {
      console.warn("Não foi possível preparar o PWA.", error);
    });

    return () => {
      window.removeEventListener("beforeinstallprompt", onInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  function installApp() {
    if (!prompt) return;

    setPrompt(null);
    void prompt.prompt().catch((error: unknown) => {
      console.warn("Não foi possível abrir a instalação do PWA.", error);
    });
  }

  return (
    <InstallAppContext.Provider value={prompt ? installApp : null}>
      {children}
    </InstallAppContext.Provider>
  );
}

function subscribeToDisplayMode(callback: () => void) {
  const mode = window.matchMedia(standaloneQuery);
  mode.addEventListener("change", callback);
  return () => mode.removeEventListener("change", callback);
}

function canShowAppleInstallInstructions() {
  const isAppleMobile =
    /iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isStandalone =
    window.matchMedia(standaloneQuery).matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone;

  return enabled && isAppleMobile && !isStandalone;
}

export function InstallApp() {
  const install = useContext(InstallAppContext);
  const showAppleInstructions = useSyncExternalStore(
    subscribeToDisplayMode,
    canShowAppleInstallInstructions,
    () => false,
  );

  if (install) {
    return (
      <button
        className={buttonClass({ variant: "secondary", className: "w-full" })}
        onClick={install}
        type="button"
      >
        <Download strokeWidth={1.75} />
        Instalar aplicativo
      </button>
    );
  }

  if (showAppleInstructions) {
    return (
      <details className="rounded-card bg-surface px-5">
        <summary className="min-h-12 cursor-pointer content-center py-3 font-semibold">
          Instalar aplicativo
        </summary>
        <p className="pb-4 text-sm text-chalk-2">
          No Safari, toque em Compartilhar e escolha Adicionar à Tela de Início.
          Se aparecer a opção Abrir como App da Web, deixe-a ativada.
        </p>
      </details>
    );
  }

  return null;
}
