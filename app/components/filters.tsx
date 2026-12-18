"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  createContext,
  Suspense,
  useContext,
  useOptimistic,
  useTransition,
  type ComponentProps,
  type FormEvent,
  type ReactNode,
} from "react";

import { chipClass, cn } from "./ui";

type FilterState = {
  navigate: (href: string, options?: { scroll?: boolean }) => void;
  /** Address being loaded, or null when the page is up to date. */
  target: string | null;
};

const FilterContext = createContext<FilterState>({
  navigate: () => {},
  target: null,
});

/**
 * Wraps a page whose filters live in the address. A new query string keeps the
 * same route, so `loading.tsx` does not show. This answers the tap instead: the
 * filter lights up and `FilterResults` shows its skeleton.
 */
export function FilterArea({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [target, setTarget] = useOptimistic<string | null>(null);

  function navigate(href: string, options?: { scroll?: boolean }) {
    startTransition(() => {
      setTarget(href);
      router.push(href, options);
    });
  }

  return (
    <FilterContext value={{ navigate, target }}>{children}</FilterContext>
  );
}

export function FilterResults({
  children,
  skeleton,
}: {
  children: ReactNode;
  skeleton: ReactNode;
}) {
  const { target } = useContext(FilterContext);
  const query = useSearchParams().toString();
  const loading = (
    <>
      <p className="sr-only" role="status">
        Carregando...
      </p>
      {skeleton}
    </>
  );

  if (target !== null) {
    return loading;
  }

  // Without a new boundary per query, Next 16.2 can hold the old screen forever
  // when a route with `loading.tsx` receives a long list.
  return (
    <Suspense fallback={loading} key={query}>
      {children}
    </Suspense>
  );
}

/** Link to the same page with another query string. */
export function FilterLink({
  href,
  scroll,
  ...props
}: Omit<ComponentProps<typeof Link>, "href" | "onNavigate"> & {
  href: string;
}) {
  const { navigate } = useContext(FilterContext);

  return (
    <Link
      href={href}
      onNavigate={(event) => {
        event.preventDefault();
        navigate(href, { scroll });
      }}
      scroll={scroll}
      {...props}
    />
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
  const { target } = useContext(FilterContext);

  return (
    <nav
      aria-label={label}
      className={cn("flex rounded-full bg-surface p-1", className)}
    >
      {options.map((option) => {
        const isActive =
          target === null ? option.active : target === option.href;

        return (
          <FilterLink
            aria-current={isActive ? "true" : undefined}
            className={cn(
              "flex h-10 flex-1 items-center justify-center rounded-full px-4 text-sm font-semibold whitespace-nowrap transition-colors",
              isActive
                ? "bg-surface-3 text-chalk"
                : "text-chalk-3 hover:text-chalk",
            )}
            href={option.href}
            key={option.href}
            scroll={false}
          >
            {option.label}
          </FilterLink>
        );
      })}
    </nav>
  );
}

export function FilterChip({
  active,
  children,
  className,
  href,
  params,
}: {
  active: boolean;
  children: ReactNode;
  className?: string;
  href: string;
  /** Query the chip stands for. `null` means that the key is absent. */
  params: Record<string, string | null>;
}) {
  const { target } = useContext(FilterContext);
  const query = new URLSearchParams(target?.split("?")[1]);
  const isActive =
    target === null
      ? active
      : Object.entries(params).every(([key, value]) => query.get(key) === value);

  return (
    <FilterLink
      aria-current={isActive ? "true" : undefined}
      className={chipClass(isActive, className)}
      href={href}
    >
      {children}
    </FilterLink>
  );
}

/** Search form that sends its filled fields in the address. */
export function FilterForm({
  action,
  ...props
}: Omit<ComponentProps<"form">, "action" | "onSubmit"> & { action: string }) {
  const { navigate } = useContext(FilterContext);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const query = new URLSearchParams();

    for (const [key, value] of new FormData(event.currentTarget)) {
      if (typeof value === "string" && value.trim()) {
        query.set(key, value.trim());
      }
    }

    const queryString = query.toString();

    navigate(queryString ? `${action}?${queryString}` : action);
  }

  return <form action={action} onSubmit={handleSubmit} {...props} />;
}
