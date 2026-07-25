import Link from "next/link";

import { fetchProtectedApi } from "@/app/internal-api";
import { AppIcon, MobileShell, SurfaceCard } from "@/app/components/mobile-ui";
import { activeWorkoutSessionResponseSchema } from "@/lib/workouts/dtos";

import { TrainingClient } from "./training-client";

export default async function Training() {
  const data = await fetchProtectedApi(
    "/api/workout-sessions/active",
    activeWorkoutSessionResponseSchema,
  );

  return (
    <MobileShell activeNav="workouts">
      {data.session ? (
        <TrainingClient initialSession={data.session} />
      ) : (
        <div className="px-4 pb-28 pt-8 lg:mx-auto lg:max-w-[900px] lg:px-10 lg:pb-12 lg:pt-10">
          <header>
            <h1 className="text-[24px] font-black leading-7 tracking-[-0.06em]">
              Treino ativo
            </h1>
            <p className="mt-1 text-sm text-[#aeb6c7]">
              Nenhuma sessao em progresso no momento.
            </p>
          </header>

          <SurfaceCard className="mt-6 px-4 py-5 text-center">
            <AppIcon className="mx-auto h-6 w-6 text-[#aeb6c7]" name="play" />
            <h2 className="mt-3 text-[18px] font-black">
              Escolha um template para comecar
            </h2>
            <p className="mt-2 text-sm text-[#aeb6c7]">
              Inicie um treino pela lista de templates ou pelo dashboard.
            </p>
            <Link
              className="mt-4 inline-flex h-11 items-center justify-center rounded bg-[#3268df] px-4 text-sm font-black uppercase text-[#071018]"
              href="/workouts"
            >
              Ver templates
            </Link>
          </SurfaceCard>
        </div>
      )}
    </MobileShell>
  );
}
