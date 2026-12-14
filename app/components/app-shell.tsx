import {
  ChartColumn,
  Dumbbell,
  History,
  House,
  LibraryBig,
  Play,
  UserRound,
  type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { buttonClass, cn } from "./ui";
import { UserAvatar } from "./user-avatar";

export type NavKey =
  | "dashboard"
  | "workouts"
  | "training"
  | "exercise"
  | "history"
  | "stats"
  | "profile";

type NavItem = { href: string; icon: LucideIcon; key: NavKey; label: string };

const home: NavItem = {
  href: "/dashboard",
  icon: House,
  key: "dashboard",
  label: "Início",
};
const workouts: NavItem = {
  href: "/workouts",
  icon: Dumbbell,
  key: "workouts",
  label: "Treinos",
};
const exercises: NavItem = {
  href: "/exercise",
  icon: LibraryBig,
  key: "exercise",
  label: "Exercícios",
};
const history: NavItem = {
  href: "/history",
  icon: History,
  key: "history",
  label: "Histórico",
};
const stats: NavItem = {
  href: "/stats",
  icon: ChartColumn,
  key: "stats",
  label: "Estatísticas",
};
const profile: NavItem = {
  href: "/profile",
  icon: UserRound,
  key: "profile",
  label: "Perfil",
};

/** The end of a loaded bar: three plates, three colors. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 36 32">
      <rect fill="#8b8f96" height="5" rx="2.5" width="36" y="13.5" />
      <rect fill="var(--plate-red)" height="32" rx="3" width="8" x="6" />
      <rect
        fill="var(--plate-blue)"
        height="26"
        rx="2.5"
        width="6"
        x="15.5"
        y="3"
      />
      <rect
        fill="var(--plate-yellow)"
        height="18"
        rx="2"
        width="5"
        x="23"
        y="7"
      />
    </svg>
  );
}

function SideLink({
  active,
  item,
  media,
}: {
  active: boolean;
  item: NavItem;
  /** Replaces the icon. */
  media?: ReactNode;
}) {
  const Icon = item.icon;

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-12 items-center gap-3.5 rounded-full px-4 font-semibold transition-colors",
        active
          ? "text-chalk ring-2 ring-chalk ring-inset"
          : "bg-surface-2 text-chalk-3 hover:bg-surface-3 hover:text-chalk",
      )}
      href={item.href}
    >
      {media ?? <Icon className="size-5" strokeWidth={1.75} />}
      {item.label}
    </Link>
  );
}

function Sidebar({ active }: { active: NavKey }) {
  return (
    <aside className="sticky top-3 my-3 ml-3 hidden h-[calc(100dvh-1.5rem)] w-[248px] shrink-0 flex-col overflow-y-auto rounded-card bg-surface px-4 pt-6 pb-4 lg:flex">
      <Link
        className="flex items-center gap-3 rounded-full px-4"
        href="/dashboard"
      >
        <BrandMark className="h-7" />
        <span className="text-[17px] font-bold tracking-[-0.02em] [font-stretch:110%]">
          Periodization
        </span>
      </Link>

      <nav aria-label="Principal" className="mt-8 grid gap-2">
        {[home, workouts, exercises, history, stats].map((item) => (
          <SideLink active={active === item.key} item={item} key={item.key} />
        ))}
      </nav>

      <Link
        className={buttonClass({ className: "mt-6" })}
        href="/training"
      >
        <Play className="fill-current" strokeWidth={0} />
        Treinar agora
      </Link>

      <nav aria-label="Conta" className="mt-auto pt-6">
        <SideLink
          active={active === "profile"}
          item={profile}
          media={<UserAvatar className="-mx-1 size-7 text-[11px]" />}
        />
      </nav>
    </aside>
  );
}

function BottomLink({ active, item }: { active: boolean; item: NavItem }) {
  const Icon = item.icon;

  return (
    <Link
      aria-current={active ? "page" : undefined}
      className={cn(
        "flex h-14 flex-1 flex-col items-center justify-center gap-1 rounded-full text-[11px] font-semibold transition-colors",
        active ? "text-chalk" : "text-chalk-3",
      )}
      href={item.href}
    >
      <Icon className="size-[22px]" strokeWidth={active ? 2.25 : 1.75} />
      {item.label}
    </Link>
  );
}

function BottomNav({ active }: { active: NavKey }) {
  return (
    <nav
      aria-label="Principal"
      className="fixed inset-x-3 bottom-[calc(0.75rem+env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[460px] items-center rounded-full bg-surface-2/95 p-1.5 shadow-[0_16px_40px_rgb(0_0_0/0.55)] backdrop-blur-xl lg:hidden"
    >
      <BottomLink active={active === home.key} item={home} />
      <BottomLink active={active === workouts.key} item={workouts} />
      <Link
        aria-label="Treinar agora"
        className="mx-1 grid size-14 shrink-0 place-items-center rounded-full bg-plate text-plate-ink transition active:scale-95"
        href="/training"
      >
        <Play className="size-6 translate-x-px fill-current" strokeWidth={0} />
      </Link>
      <BottomLink active={active === exercises.key} item={exercises} />
      <BottomLink active={active === history.key} item={history} />
    </nav>
  );
}

export function AppShell({
  active,
  children,
  className,
  focus = false,
}: {
  active: NavKey;
  children: ReactNode;
  className?: string;
  /** Hides the bottom navigation while a workout is running. */
  focus?: boolean;
}) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[1440px]">
      <Sidebar active={active} />
      <main
        className={cn(
          "min-w-0 flex-1 px-5 pt-6 lg:px-10 lg:pt-9 lg:pb-16",
          focus ? "pb-36" : "pb-32",
          className,
        )}
      >
        <div className="mx-auto w-full max-w-[1120px]">{children}</div>
      </main>
      {focus ? null : <BottomNav active={active} />}
    </div>
  );
}
