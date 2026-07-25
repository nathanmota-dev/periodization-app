import Link from "next/link";
import type { ReactNode, SVGProps } from "react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type NavKey = "dashboard" | "workouts" | "exercise" | "history" | "profile";
type ShellNavKey = NavKey | "stats";

type IconName =
  | "home"
  | "dumbbell"
  | "history"
  | "user"
  | "play"
  | "pulse"
  | "trend"
  | "arrowRight"
  | "timer"
  | "more"
  | "check"
  | "plus"
  | "search"
  | "heart"
  | "heartFilled"
  | "back"
  | "trophy"
  | "wave"
  | "chart"
  | "calendar"
  | "rotate";

const navItems: Array<{
  key: NavKey;
  href: string;
  label: string;
  icon: IconName;
}> = [
  { key: "dashboard", href: "/dashboard", label: "Início", icon: "home" },
  { key: "workouts", href: "/workouts", label: "Treinos", icon: "dumbbell" },
  { key: "exercise", href: "/exercise", label: "Exercícios", icon: "search" },
  { key: "history", href: "/history", label: "Histórico", icon: "history" },
  { key: "profile", href: "/profile", label: "Perfil", icon: "user" },
];

export function MobileShell({
  activeNav,
  children,
  className,
}: {
  activeNav: ShellNavKey;
  children: ReactNode;
  className?: string;
}) {
  return (
    <main className="min-h-dvh bg-[#020306] text-white sm:bg-[radial-gradient(circle_at_top,#111827_0,#020306_54%)] lg:p-6">
      <div
        className={cn(
          "relative mx-auto min-h-dvh w-full max-w-[390px] overflow-hidden border-x border-[#202127] bg-[#07080b] shadow-2xl lg:flex lg:min-h-[calc(100dvh-3rem)] lg:max-w-[1440px] lg:rounded-[28px] lg:border lg:border-[#242832] lg:shadow-[0_24px_90px_rgba(0,0,0,0.42)]",
          className,
        )}
      >
        <DesktopSidebar activeNav={activeNav} />
        <div className="relative min-w-0 flex-1 bg-[#07080b] lg:min-h-[calc(100dvh-3rem)] lg:overflow-y-auto">
          {children}
        </div>
        <BottomNav activeNav={activeNav === "stats" ? "dashboard" : activeNav} />
      </div>
    </main>
  );
}

function DesktopSidebar({ activeNav }: { activeNav: ShellNavKey }) {
  return (
    <aside className="hidden w-[248px] shrink-0 flex-col border-r border-[#242832] bg-[#0b0d12] px-5 py-6 lg:flex">
      <Link className="flex items-center gap-3" href="/dashboard">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#214e9d] bg-[#0d1c3a] text-[#2f7bff] shadow-[0_0_28px_rgba(47,123,255,0.2)]">
          <AppIcon className="h-6 w-6" name="dumbbell" />
        </span>
        <span>
          <span className="block text-[15px] font-black tracking-[-0.03em]">
            Periodization
          </span>
          <span className="block text-[10px] font-black uppercase tracking-[0.2em] text-[#70798b]">
            Logbook
          </span>
        </span>
      </Link>

      <div className="mt-10 flex-1 space-y-8">
        <div>
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#626b7d]">
            Visão geral
          </p>
          <div className="space-y-1">
            <DesktopNavItem active={activeNav === "dashboard"} item={navItems[0]!} />
            <DesktopNavItem
              active={activeNav === "stats"}
              item={{ href: "/stats", icon: "chart", key: "dashboard", label: "Estatísticas" }}
            />
          </div>
        </div>

        <div>
          <p className="mb-3 px-3 text-[10px] font-black uppercase tracking-[0.2em] text-[#626b7d]">
            Treinamento
          </p>
          <div className="space-y-1">
            {navItems.slice(1, 4).map((item) => (
              <DesktopNavItem active={activeNav === item.key} item={item} key={item.key} />
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-[#242832] pt-5">
        <DesktopNavItem
          active={activeNav === "profile"}
          item={navItems[4]!}
        />
        <div className="mt-4 flex items-center gap-3 rounded-xl bg-[#11141b] px-3 py-3">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-[#17284a] text-xs font-black text-[#7eacff]">
            N
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-black text-[#d9deea]">Seu treino</p>
            <p className="truncate text-[11px] text-[#70798b]">Foco em progresso</p>
          </div>
        </div>
      </div>
    </aside>
  );
}

function DesktopNavItem({
  active,
  item,
}: {
  active: boolean;
  item: { href: string; icon: IconName; key: NavKey; label: string };
}) {
  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-11 items-center gap-3 rounded-xl px-3 text-sm font-bold transition-colors",
        active
          ? "bg-[#17284a] text-white shadow-[inset_3px_0_0_#2f7bff]"
          : "text-[#9fa7b8] hover:bg-[#151922] hover:text-white",
      )}
      href={item.href}
    >
      <AppIcon className="h-[19px] w-[19px]" name={item.icon} />
      <span>{item.label}</span>
    </Link>
  );
}

export function BottomNav({ activeNav }: { activeNav: NavKey }) {
  return (
    <nav className="fixed bottom-0 left-1/2 z-50 flex h-[74px] w-full max-w-[390px] -translate-x-1/2 items-center justify-around border-t border-[#24262d] bg-[#07080b]/95 px-2 shadow-[0_-18px_36px_rgba(0,0,0,0.42)] backdrop-blur lg:hidden">
      {navItems.map((item) => {
        const active = item.key === activeNav;

        return (
          <Link
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex min-w-12 flex-col items-center gap-1 text-[10px] font-medium transition-colors",
              active ? "text-[#2f7bff]" : "text-[#a9adba]",
            )}
            href={item.href}
            key={item.key}
          >
            <AppIcon className="h-6 w-6" name={item.icon} />
            <span>{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
}

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <main className="min-h-dvh bg-[#020306] text-white sm:bg-[radial-gradient(circle_at_top,#111827_0,#020306_54%)] lg:p-6">
      <div className="relative mx-auto flex min-h-dvh w-full max-w-[390px] flex-col overflow-hidden border-x border-[#202127] bg-[#07080b] px-5 py-7 shadow-2xl lg:min-h-[calc(100dvh-3rem)] lg:max-w-[1200px] lg:rounded-[28px] lg:border lg:border-[#242832] lg:px-12 lg:py-10 lg:shadow-[0_24px_90px_rgba(0,0,0,0.42)]">
        <div className="pointer-events-none absolute -right-24 -top-24 h-56 w-56 rounded-full bg-[#2f7bff]/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-20 -left-20 h-52 w-52 rounded-full bg-[#35bd91]/10 blur-3xl" />
        {children}
      </div>
    </main>
  );
}

export function SurfaceCard({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "rounded-xl border border-[#282a31] bg-[#101116] shadow-[0_12px_35px_rgba(0,0,0,0.2)]",
        className,
      )}
    >
      {children}
    </div>
  );
}

export function MiniLabel({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "text-[11px] font-black uppercase tracking-wide text-[#aeb6c7]",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function AppIcon({
  name,
  className,
  strokeWidth = 2,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  const common: SVGProps<SVGSVGElement> = {
    className,
    fill: "none",
    stroke: "currentColor",
    strokeLinecap: "round",
    strokeLinejoin: "round",
    strokeWidth,
    viewBox: "0 0 24 24",
  };

  switch (name) {
    case "home":
      return (
        <svg {...common}>
          <path d="m3 10 9-7 9 7" />
          <path d="M5 9.5V21h5v-6h4v6h5V9.5" />
        </svg>
      );
    case "dumbbell":
      return (
        <svg {...common}>
          <path d="m6.5 6.5 11 11" />
          <path d="m3.5 9.5 2-2" />
          <path d="m7.5 3.5-4 4" />
          <path d="m16.5 20.5 4-4" />
          <path d="m18.5 18.5 2-2" />
          <path d="m8.5 12.5 4-4" />
          <path d="m11.5 15.5 4-4" />
        </svg>
      );
    case "history":
      return (
        <svg {...common}>
          <path d="M3 12a9 9 0 1 0 3-6.7" />
          <path d="M3 4v5h5" />
          <path d="M12 7v5l3 2" />
        </svg>
      );
    case "user":
      return (
        <svg {...common}>
          <path d="M19 21a7 7 0 0 0-14 0" />
          <circle cx="12" cy="7" r="4" />
        </svg>
      );
    case "play":
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M8 5.7v12.6c0 1.1 1.2 1.8 2.1 1.2l9.7-6.3c.8-.5.8-1.8 0-2.3L10.1 4.5C9.2 3.9 8 4.6 8 5.7Z" />
        </svg>
      );
    case "pulse":
      return (
        <svg {...common}>
          <path d="M3 12h3l2-6 4 12 2-6h7" />
        </svg>
      );
    case "trend":
      return (
        <svg {...common}>
          <path d="M3 17 9 11l4 4 7-8" />
          <path d="M15 7h5v5" />
        </svg>
      );
    case "arrowRight":
      return (
        <svg {...common}>
          <path d="M5 12h14" />
          <path d="m13 6 6 6-6 6" />
        </svg>
      );
    case "timer":
      return (
        <svg {...common}>
          <path d="M10 2h4" />
          <path d="M12 14V9" />
          <path d="m12 14-3 2" />
          <circle cx="12" cy="14" r="8" />
        </svg>
      );
    case "more":
      return (
        <svg {...common}>
          <circle cx="12" cy="5" r="1" />
          <circle cx="12" cy="12" r="1" />
          <circle cx="12" cy="19" r="1" />
        </svg>
      );
    case "check":
      return (
        <svg {...common}>
          <path d="m5 12 4 4 10-10" />
        </svg>
      );
    case "plus":
      return (
        <svg {...common}>
          <path d="M12 5v14" />
          <path d="M5 12h14" />
        </svg>
      );
    case "search":
      return (
        <svg {...common}>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.2-3.2" />
        </svg>
      );
    case "heart":
      return (
        <svg {...common}>
          <path d="M20.8 4.6a5.4 5.4 0 0 0-7.6 0L12 5.8l-1.2-1.2a5.4 5.4 0 0 0-7.6 7.6L12 21l8.8-8.8a5.4 5.4 0 0 0 0-7.6Z" />
        </svg>
      );
    case "heartFilled":
      return (
        <svg className={className} fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 21.2 3.4 12.7a5.6 5.6 0 0 1 7.9-7.9l.7.7.7-.7a5.6 5.6 0 0 1 7.9 7.9L12 21.2Z" />
        </svg>
      );
    case "back":
      return (
        <svg {...common}>
          <path d="m15 18-6-6 6-6" />
        </svg>
      );
    case "trophy":
      return (
        <svg {...common}>
          <path d="M8 21h8" />
          <path d="M12 17v4" />
          <path d="M7 4h10v6a5 5 0 0 1-10 0V4Z" />
          <path d="M7 7H4a3 3 0 0 0 3 3" />
          <path d="M17 7h3a3 3 0 0 1-3 3" />
        </svg>
      );
    case "wave":
      return (
        <svg {...common}>
          <path d="M3 12h3l2-5 4 10 2-5h7" />
          <path d="M4 18h16" />
        </svg>
      );
    case "chart":
      return (
        <svg {...common}>
          <path d="M4 19V5" />
          <path d="M4 19h16" />
          <path d="m7 15 4-4 3 3 5-7" />
        </svg>
      );
    case "calendar":
      return (
        <svg {...common}>
          <path d="M8 2v4" />
          <path d="M16 2v4" />
          <rect height="17" rx="2" width="18" x="3" y="4" />
          <path d="M3 10h18" />
        </svg>
      );
    case "rotate":
      return (
        <svg {...common}>
          <path d="M21 12a9 9 0 1 1-2.6-6.4" />
          <path d="M21 3v6h-6" />
        </svg>
      );
  }
}
