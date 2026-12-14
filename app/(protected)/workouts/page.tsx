import { ArrowRight, Play, Plus } from "lucide-react";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { AppShell } from "@/app/components/app-shell";
import { Plate } from "@/app/components/plate";
import { buttonClass, EmptyState, PageHeader } from "@/app/components/ui";
import { plateEngraving, workoutPlate } from "@/app/plates";
import {
  listWorkoutTemplatesResponseSchema,
  type ListWorkoutTemplatesResponseDto,
} from "@/lib/workouts/dtos";

type WorkoutTemplateListItem =
  ListWorkoutTemplatesResponseDto["templates"][number];

function pluralize(value: number, singular: string, plural: string) {
  return value === 1 ? singular : plural;
}

function lastPerformedText(template: WorkoutTemplateListItem) {
  const days = template.daysSinceLastPerformed;

  if (days === undefined) {
    return "Sem histórico";
  }

  if (days === 0) {
    return "Feito hoje";
  }

  return days === 1 ? "Feito ontem" : `Feito há ${days} dias`;
}

async function workoutTemplatesApiUrl() {
  const requestHeaders = await headers();
  const host =
    requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host");
  const protocol = requestHeaders.get("x-forwarded-proto") ?? "http";
  const origin = host ? `${protocol}://${host}` : "http://localhost:3000";

  return {
    cookie: requestHeaders.get("cookie"),
    url: new URL("/api/workout-templates", origin).toString(),
  };
}

async function getWorkoutTemplatesFromApi(): Promise<ListWorkoutTemplatesResponseDto> {
  const { cookie, url } = await workoutTemplatesApiUrl();
  const response = await fetch(url, {
    cache: "no-store",
    headers: cookie ? { cookie } : undefined,
  });

  if (response.status === 401) {
    redirect("/");
  }

  if (!response.ok) {
    throw new Error(`Failed to load workout templates: ${response.status}`);
  }

  return listWorkoutTemplatesResponseSchema.parse(await response.json());
}

function ActiveSession({
  activeSession,
}: {
  activeSession: NonNullable<ListWorkoutTemplatesResponseDto["activeSession"]>;
}) {
  return (
    <section
      className="mt-7 flex flex-wrap items-center justify-between gap-x-6 gap-y-5 rounded-hero bg-plate p-6 text-plate-ink"
      data-plate={workoutPlate({ name: activeSession.templateName })}
    >
      <div className="min-w-0">
        <p className="font-semibold opacity-80">Em progresso</p>
        <h2 className="type-title mt-1">{activeSession.templateName}</h2>
        <p className="mt-1 font-medium opacity-80">
          {activeSession.completedExerciseCount} de{" "}
          {activeSession.totalExerciseCount} exercícios iniciados
        </p>
      </div>
      <Link
        className={buttonClass({
          className: "w-full sm:w-auto",
          size: "lg",
          variant: "onPlate",
        })}
        href="/training"
      >
        <Play className="fill-current" strokeWidth={0} />
        Retomar treino
      </Link>
    </section>
  );
}

function TemplateCard({ template }: { template: WorkoutTemplateListItem }) {
  return (
    <Link
      className="group relative isolate flex min-h-[208px] flex-col justify-between overflow-hidden rounded-hero bg-surface p-6 transition-colors hover:bg-surface-2"
      data-plate={workoutPlate(template)}
      href={`/workouts/${template.id}`}
    >
      <Plate
        className="absolute! -right-20 -bottom-20 -z-10 w-[232px] transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:-translate-x-2 group-hover:-rotate-12"
        engraving={plateEngraving(template.name)}
      />
      <div>
        <h2 className="type-title text-[1.75rem] break-words">
          {template.name}
        </h2>
        <p className="mt-1.5 max-w-[26ch] text-chalk-2">{template.focus}</p>
      </div>
      <div className="max-w-[60%] text-sm leading-relaxed text-chalk-2">
        <p>
          {template.exerciseCount}{" "}
          {pluralize(template.exerciseCount, "exercício", "exercícios")},{" "}
          {template.estimatedDurationMinutes} min
        </p>
        <p>
          {template.lastValidSetCount !== undefined ? (
            <>
              {template.lastValidSetCount}{" "}
              {pluralize(template.lastValidSetCount, "série", "séries")} na
              última
            </>
          ) : null}
        </p>
        <p className="font-semibold text-chalk">{lastPerformedText(template)}</p>
      </div>
    </Link>
  );
}

export default async function Workouts() {
  const { activeSession, templates } = await getWorkoutTemplatesFromApi();

  return (
    <AppShell active="workouts">
      <PageHeader
        actions={
          <Link className={buttonClass()} href="/workouts/new">
            <Plus strokeWidth={2} />
            Novo treino
          </Link>
        }
        title="Treinos"
      />

      {activeSession ? <ActiveSession activeSession={activeSession} /> : null}

      {templates.length > 0 ? (
        <section
          aria-label="Seus treinos"
          className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3"
        >
          {templates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </section>
      ) : (
        <EmptyState
          action={
            <Link className={buttonClass()} href="/workouts/new">
              Criar o primeiro
              <ArrowRight />
            </Link>
          }
          className="mt-7"
          title="Nenhum treino criado"
        >
          Um treino guarda os exercícios na ordem, com séries, repetições e
          descanso. Você monta uma vez e usa toda semana.
        </EmptyState>
      )}
    </AppShell>
  );
}
