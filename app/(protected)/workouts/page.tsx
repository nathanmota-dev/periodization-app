import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";

import {
  AppIcon,
  cn,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";
import {
  listWorkoutTemplatesResponseSchema,
  type ListWorkoutTemplatesResponseDto,
} from "@/lib/workouts/dtos";

const templateAccentClasses = [
  "border-l-[#2f7bff]",
  "border-l-[#35bd91]",
  "border-l-[#c77dff]",
];

type WorkoutTemplateListItem =
  ListWorkoutTemplatesResponseDto["templates"][number];

function pluralize(value: number, singular: string, plural: string) {
  return value === 1 ? singular : plural;
}

function templateHref(template: WorkoutTemplateListItem) {
  return `/workouts/${template.id}`;
}

function exerciseCountLabel(exerciseCount: number) {
  return `${exerciseCount} ${pluralize(
    exerciseCount,
    "exercício",
    "exercícios",
  )}`;
}

function validSetCountLabel(validSetCount?: number) {
  if (validSetCount === undefined) {
    return "Sem histórico";
  }

  return `${validSetCount} ${pluralize(validSetCount, "série", "séries")}`;
}

function lastPerformedValue(template: WorkoutTemplateListItem) {
  const daysSinceLastPerformed = template.daysSinceLastPerformed;

  if (daysSinceLastPerformed === undefined) {
    return "Nunca";
  }

  if (daysSinceLastPerformed === 0) {
    return "Hoje";
  }

  if (daysSinceLastPerformed === 1) {
    return "Ontem";
  }

  return `${daysSinceLastPerformed}d`;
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

function ActiveSessionCard({
  activeSession,
}: {
  activeSession: ListWorkoutTemplatesResponseDto["activeSession"];
}) {
  if (!activeSession) {
    return null;
  }

  return (
    <SurfaceCard className="mt-5 border-l-[3px] border-l-[#35bd91] bg-[#08100d] px-4 py-4">
      <div className="flex items-center justify-between">
        <div>
          <MiniLabel className="text-[#35bd91]">Em progresso</MiniLabel>
          <h2 className="mt-1 text-[18px] font-black">
            {activeSession.templateName}
          </h2>
          <p className="mt-1 text-sm text-[#aeb6c7]">
            {activeSession.completedExerciseCount} de{" "}
            {activeSession.totalExerciseCount} exercícios completos
          </p>
        </div>
        <Link
          className="rounded bg-[#35bd91] px-4 py-2 text-xs font-black uppercase text-[#071018]"
          href="/training"
        >
          Retomar
        </Link>
      </div>
    </SurfaceCard>
  );
}

function TemplateCard({
  template,
  index,
}: {
  template: WorkoutTemplateListItem;
  index: number;
}) {
  const accent =
    templateAccentClasses[index % templateAccentClasses.length] ??
    templateAccentClasses[0];

  return (
    <Link className="block" href={templateHref(template)}>
      <SurfaceCard
        className={cn("border-l-[3px] bg-[#08090c] px-4 py-4", accent)}
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-[20px] font-black uppercase leading-6 tracking-[-0.04em]">
              {template.name}
            </h2>
            <p className="mt-1 text-[14px] font-semibold text-[#b8bfce]">
              {template.focus}
            </p>
          </div>
          <AppIcon className="h-5 w-5 text-[#aeb6c7]" name="arrowRight" />
        </div>

        <div className="mt-4 grid grid-cols-2 gap-2 text-center">
          {[
            ["Exercícios", exerciseCountLabel(template.exerciseCount)],
            ["Sem fazer", lastPerformedValue(template)],
            ["Últ. séries", validSetCountLabel(template.lastValidSetCount)],
            ["Duração", `${template.estimatedDurationMinutes} min`],
          ].map(([label, value]) => (
            <div className="rounded-lg bg-[#111216] px-2 py-2" key={label}>
              <p className="text-[10px] text-[#8f98aa]">{label}</p>
              <p className="mt-1 text-[12px] font-black">{value}</p>
            </div>
          ))}
        </div>
      </SurfaceCard>
    </Link>
  );
}

function EmptyTemplatesCard() {
  return (
    <SurfaceCard className="px-4 py-5 text-center lg:col-span-2 xl:col-span-3">
      <AppIcon className="mx-auto h-5 w-5 text-[#aeb6c7]" name="plus" />
      <h2 className="mt-3 text-[17px] font-black uppercase">
        Nenhum treino criado
      </h2>
      <p className="mt-1 text-sm text-[#aeb6c7]">
        Crie seu primeiro template para iniciar o log.
      </p>
      <Link
        className="mt-4 inline-flex h-10 items-center justify-center rounded bg-[#3268df] px-4 text-xs font-black uppercase text-[#071018]"
        href="/workouts/new"
      >
        Criar Template
      </Link>
    </SurfaceCard>
  );
}

export default async function Workouts() {
  const { activeSession, templates } = await getWorkoutTemplatesFromApi();

  return (
    <MobileShell activeNav="workouts">
      <div className="px-4 pb-28 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-[25px] font-black leading-7 tracking-[-0.06em]">
              Treinos
            </h1>
            <p className="mt-1 text-[14px] text-[#aeb6c7]">
              Escolha um template para iniciar.
            </p>
          </div>

          <Link
            className="grid h-10 w-10 place-items-center rounded-full bg-[#3268df] text-[#071018]"
            href="/workouts/new"
          >
            <AppIcon className="h-5 w-5" name="plus" strokeWidth={3} />
          </Link>
        </header>

        <ActiveSessionCard activeSession={activeSession} />

        <div className="my-5 flex justify-center lg:my-8">
          <hr className="w-full border-t border-[#24262d]" />
        </div>

        <section className="space-y-3 lg:grid lg:grid-cols-2 lg:gap-4 lg:space-y-0 xl:grid-cols-3">
          {templates.length > 0 ? (
            templates.map((template, index) => (
              <TemplateCard
                index={index}
                key={template.id}
                template={template}
              />
            ))
          ) : (
            <EmptyTemplatesCard />
          )}
        </section>
      </div>
    </MobileShell>
  );
}
