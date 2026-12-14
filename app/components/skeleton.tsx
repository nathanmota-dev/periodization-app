import type { ReactNode } from "react";

import { AppShell, type NavKey } from "./app-shell";
import { Card, cn } from "./ui";

/** A block that stands in for content. Size and radius come from the class. */
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-full bg-surface-2 motion-safe:animate-pulse",
        className,
      )}
    />
  );
}

/**
 * Shell of a `loading.tsx`. The navigation is the real one, so the tapped item
 * lights up at once and the user can still go somewhere else.
 */
export function SkeletonScreen({
  active,
  children,
  focus,
}: {
  active: NavKey;
  children: ReactNode;
  focus?: boolean;
}) {
  return (
    <AppShell active={active} focus={focus}>
      <p className="sr-only" role="status">
        Carregando...
      </p>
      {children}
    </AppShell>
  );
}

/** Same height as `Figure`. */
export function SkeletonFigures({
  className,
  count,
}: {
  className?: string;
  count: number;
}) {
  return (
    <div className={cn("flex flex-wrap gap-x-9 gap-y-5", className)}>
      {Array.from({ length: count }, (_, index) => (
        <div key={index}>
          <Skeleton className="h-7 w-14" />
          <Skeleton className="mt-1.5 h-4 w-18" />
        </div>
      ))}
    </div>
  );
}

/** Thumbnail, name and metadata, as in every list of the app. */
export function SkeletonRow({
  className,
  mediaClassName = "size-14 rounded-tile!",
  trailing,
}: {
  className?: string;
  mediaClassName?: string;
  trailing?: ReactNode;
}) {
  return (
    <div className={cn("flex items-center gap-4", className)}>
      <Skeleton className={cn("shrink-0", mediaClassName)} />
      <div className="min-w-0 flex-1">
        <Skeleton className="h-5 w-3/5" />
        <Skeleton className="mt-1.5 h-4 w-2/5" />
      </div>
      {trailing}
    </div>
  );
}

/** Colored block at the top of a workout. The color is only known later. */
export function SkeletonHero({
  className,
  children,
}: {
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "flex min-h-[424px] flex-col justify-end rounded-hero bg-surface p-6 sm:min-h-[400px] sm:p-8",
        className,
      )}
    >
      <Skeleton className="h-10 w-3/5 max-w-[320px]" />
      <Skeleton className="mt-3 h-5 w-2/5 max-w-[220px]" />
      <div className="mt-7 flex flex-wrap items-end justify-between gap-x-8 gap-y-6">
        {children}
      </div>
    </div>
  );
}

export function SkeletonBodyMapCard() {
  return (
    <Card className="p-6">
      <Skeleton className="h-6 w-40" />
      <Skeleton className="mt-4 h-[270px] rounded-tile!" />
    </Card>
  );
}
