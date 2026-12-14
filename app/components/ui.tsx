import { CircleAlert, CircleCheck, ChevronLeft, Trophy } from "lucide-react";
import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";

export function cn(...classes: Array<string | false | null | undefined>) {
  return classes.filter(Boolean).join(" ");
}

type ButtonVariant = "primary" | "secondary" | "ghost" | "onPlate" | "danger";
type ButtonSize = "sm" | "md" | "lg";

const buttonVariants: Record<ButtonVariant, string> = {
  primary: "bg-plate text-plate-ink hover:brightness-110",
  secondary: "bg-surface-2 text-chalk hover:bg-surface-3",
  ghost: "text-chalk-2 hover:bg-surface-2 hover:text-chalk",
  onPlate: "bg-plate-ink text-plate hover:opacity-90",
  danger: "bg-surface-2 text-danger hover:bg-surface-3",
};

const buttonSizes: Record<ButtonSize, string> = {
  sm: "h-10 px-4 text-sm",
  md: "h-12 px-5",
  lg: "h-14 px-7 text-base",
};

export function buttonClass({
  className,
  size = "md",
  variant = "primary",
}: {
  className?: string;
  size?: ButtonSize;
  variant?: ButtonVariant;
} = {}) {
  return cn(
    "inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap transition duration-150 select-none active:scale-[0.98] disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-[18px] [&_svg]:shrink-0",
    buttonVariants[variant],
    buttonSizes[size],
    className,
  );
}

export function iconButtonClass(className?: string) {
  return cn(
    "grid size-12 shrink-0 place-items-center rounded-full bg-surface-2 text-chalk-2 transition duration-150 hover:bg-surface-3 hover:text-chalk active:scale-[0.96] disabled:pointer-events-none disabled:opacity-40 [&_svg]:size-5",
    className,
  );
}

export const fieldClass =
  "h-12 w-full min-w-0 rounded-tile border border-transparent bg-surface-2 px-4 text-base font-medium text-chalk outline-none transition-colors placeholder:text-chalk-3 hover:bg-surface-3 focus:border-chalk-3 focus:bg-surface-2";

export function Card({ className, ...props }: ComponentProps<"div">) {
  return (
    <div className={cn("rounded-card bg-surface", className)} {...props} />
  );
}

export function PageHeader({
  actions,
  backHref,
  children,
  title,
}: {
  actions?: ReactNode;
  backHref?: string;
  children?: ReactNode;
  title: ReactNode;
}) {
  return (
    <header>
      {backHref ? (
        <Link
          aria-label="Voltar"
          className={iconButtonClass("mb-5")}
          href={backHref}
        >
          <ChevronLeft strokeWidth={1.75} />
        </Link>
      ) : null}
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4">
        <div className="min-w-0">
          <h1 className="type-title">{title}</h1>
          {children ? (
            <div className="mt-2 max-w-[52ch] text-chalk-2">{children}</div>
          ) : null}
        </div>
        {actions ? (
          <div className="flex items-center gap-2">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}

export function SectionHeading({
  action,
  children,
  className,
}: {
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex min-h-10 items-center justify-between gap-4",
        className,
      )}
    >
      <h2 className="type-heading">{children}</h2>
      {action}
    </div>
  );
}

export const textLinkClass =
  "inline-flex min-h-10 items-center gap-1.5 text-sm font-semibold text-chalk-2 transition-colors hover:text-chalk [&_svg]:size-4";

/** A number with its unit and a quiet label under it. */
export function Figure({
  className,
  label,
  unit,
  value,
}: {
  className?: string;
  label: ReactNode;
  unit?: string;
  value: ReactNode;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="type-figure text-[1.75rem] whitespace-nowrap">
        {value}
        {unit ? (
          <span className="ml-1 text-sm font-semibold tracking-normal opacity-60">
            {unit}
          </span>
        ) : null}
      </p>
      <p className="mt-1.5 text-[13px] leading-tight font-medium opacity-70">
        {label}
      </p>
    </div>
  );
}

export function chipClass(active: boolean, className?: string) {
  return cn(
    "inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors",
    active
      ? "bg-chalk text-bg"
      : "bg-surface-2 text-chalk-2 hover:bg-surface-3 hover:text-chalk",
    className,
  );
}

export function Segmented({
  className,
  label,
  options,
}: {
  className?: string;
  label: string;
  options: Array<{ active: boolean; href: string; label: string }>;
}) {
  return (
    <nav
      aria-label={label}
      className={cn("flex rounded-full bg-surface p-1", className)}
    >
      {options.map((option) => (
        <Link
          aria-current={option.active ? "true" : undefined}
          className={cn(
            "flex h-10 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors",
            option.active
              ? "bg-surface-3 text-chalk"
              : "text-chalk-3 hover:text-chalk",
          )}
          href={option.href}
          key={option.href}
          scroll={false}
        >
          {option.label}
        </Link>
      ))}
    </nav>
  );
}

export function PrBadge({ children }: { children: ReactNode }) {
  return (
    <span className="inline-flex h-6 shrink-0 items-center gap-1 rounded-full bg-chalk px-2 text-xs font-bold whitespace-nowrap text-bg">
      <Trophy aria-hidden="true" className="size-3" strokeWidth={2.5} />
      {children}
    </span>
  );
}

export function Notice({
  children,
  className,
  tone = "error",
}: {
  children: ReactNode;
  className?: string;
  tone?: "error" | "success";
}) {
  const Icon = tone === "error" ? CircleAlert : CircleCheck;

  return (
    <p
      className={cn(
        "flex items-start gap-2.5 rounded-tile bg-surface-2 px-4 py-3 text-sm font-medium",
        tone === "error" ? "text-danger" : "text-chalk",
        className,
      )}
      role={tone === "error" ? "alert" : "status"}
    >
      <Icon aria-hidden="true" className="mt-0.5 size-4 shrink-0" />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export function EmptyState({
  action,
  children,
  className,
  title,
}: {
  action?: ReactNode;
  children?: ReactNode;
  className?: string;
  title: string;
}) {
  return (
    <Card className={cn("px-6 py-10 sm:px-8", className)}>
      <h2 className="type-heading">{title}</h2>
      {children ? (
        <p className="mt-2 max-w-[46ch] text-chalk-2">{children}</p>
      ) : null}
      {action ? <div className="mt-6">{action}</div> : null}
    </Card>
  );
}

export function Field({
  children,
  className,
  hint,
  label,
}: {
  children: ReactNode;
  className?: string;
  hint?: string;
  label: string;
}) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="mb-2 flex items-baseline justify-between gap-2 text-[13px] font-semibold text-chalk-2">
        {label}
        {hint ? (
          <span className="font-medium text-chalk-3">{hint}</span>
        ) : null}
      </span>
      {children}
    </label>
  );
}

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-block size-[18px] shrink-0 animate-spin rounded-full border-2 border-current/25 border-t-current",
        className,
      )}
    />
  );
}
