import { Play, Plus } from "lucide-react";
import Link from "next/link";

import { RememberActiveWorkout } from "@/app/active-workout";
import { AppShell } from "@/app/components/app-shell";
import { PlateChip } from "@/app/components/plate";
import {
  buttonClass,
  EmptyState,
  PageHeader,
} from "@/app/components/ui";
import { workoutPlate } from "@/app/plates";
import { loadProtected } from "@/app/protected-data";
import { getActiveWorkoutSession } from "@/lib/workouts/workout-sessions.service";
import { listWorkoutTemplates } from "@/lib/workouts/workout-templates.service";

import { StartWorkoutButton } from "../../workouts/start-workout-button";
import { TrainingClient } from "../training-client";

function waitingText(days?: number) {
  if (days === undefined) {
    return "Nunca feito";
  }

  if (days === 0) {
    return "Feito hoje";
  }

  return days === 1 ? "Feito ontem" : `Há ${days} dias`;
}

async function StartWorkout() {
  const { templates } = await loadProtected(listWorkoutTemplates());
  // The workout that has waited longest comes first, like the dashboard.
  const sorted = [...templates].sort((left, right) =>
    (left.lastPerformedAt ?? "").localeCompare(right.lastPerformedAt ?? ""),
  );

  return (
    <AppShell active="training">
      <RememberActiveWorkout active={false} />
      <PageHeader title="Qual é o treino de hoje?" />

      {sorted.length > 0 ? (
        <ul className="mt-7 grid grid-cols-1 gap-3 md:grid-cols-2">
          {sorted.map((template) => (
            <li
              className="flex items-center gap-4 rounded-card bg-surface p-4"
              data-plate={workoutPlate(template)}
              key={template.id}
            >
              <PlateChip
                className="size-14! text-base"
                color={workoutPlate(template)}
                name={template.name}
              />
              <Link
                className="min-w-0 flex-1 hover:underline"
                href={`/workouts/${template.id}`}
              >
                <h2 className="truncate text-[17px] font-bold">
                  {template.name}
                </h2>
                <p className="truncate text-[13px] text-chalk-3">
                  {waitingText(template.daysSinceLastPerformed)}
                </p>
              </Link>
              <StartWorkoutButton
                className={buttonClass()}
                containerClassName="shrink-0"
                templateId={template.id}
              >
                <Play className="fill-current" strokeWidth={0} />
                Iniciar
              </StartWorkoutButton>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          action={
            <Link className={buttonClass()} href="/workouts/new">
              <Plus strokeWidth={2} />
              Criar treino
            </Link>
          }
          className="mt-7"
          title="Você ainda não tem um treino"
        >
          Monte o primeiro com os exercícios que você já faz. Leva uns dois
          minutos.
        </EmptyState>
      )}
    </AppShell>
  );
}

export default async function Training() {
  const { session } = await loadProtected(getActiveWorkoutSession());

  if (!session) {
    return StartWorkout();
  }

  return (
    <AppShell active="training" focus>
      <RememberActiveWorkout active />
      <TrainingClient initialSession={session} />
    </AppShell>
  );
}
