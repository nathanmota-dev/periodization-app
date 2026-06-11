import Link from "next/link";
import { AppIcon, MobileShell, SurfaceCard } from "@/app/components/mobile-ui";

const draftExercises = [
  ["Hack Squat", "3 séries", "6-10 reps"],
  ["Leg Press 45°", "3 séries", "10-15 reps"],
  ["Mesa Flexora", "4 séries", "8-15 reps"],
  ["Cadeira Extensora", "3 séries", "12-20 reps"],
];

export default function NewWorkout() {
  return (
    <MobileShell activeNav="workouts">
      <div className="px-4 pb-44 pt-5">
        <header className="flex items-center gap-3">
          <Link
            className="grid h-9 w-9 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
            href="/workouts/lower-a"
          >
            <AppIcon className="h-5 w-5" name="back" />
          </Link>
          <div>
            <h1 className="text-[24px] font-black leading-7 tracking-[-0.06em]">
              Criar Treino
            </h1>
            <p className="text-sm text-[#aeb6c7]">Mock visual do template.</p>
          </div>
        </header>

        <SurfaceCard className="mt-5 px-4 py-4">
          <label className="block text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
            Nome do treino
          </label>
          <div className="mt-2 rounded-lg border border-white bg-[#07080b] px-3 py-3 text-[18px] font-black uppercase">
            Lower A
          </div>

          <label className="mt-4 block text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
            Foco
          </label>
          <div className="mt-2 rounded-lg border border-[#30323a] bg-[#07080b] px-3 py-3 text-[15px] font-semibold text-[#d9deea]">
            Quadríceps
          </div>
        </SurfaceCard>

        <section className="mt-6">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-black tracking-[-0.04em]">
              Exercícios
            </h2>
            <Link
              className="rounded bg-[#24262d] px-3 py-2 text-xs font-black uppercase text-[#b8bfce]"
              href="/exercise"
            >
              Adicionar
            </Link>
          </div>

          <div className="mt-4 space-y-3">
            {draftExercises.map(([name, sets, reps], index) => (
              <SurfaceCard className="px-3 py-3" key={name}>
                <div className="flex items-center gap-3">
                  <div className="text-[#626775]">
                    <AppIcon className="h-5 w-5" name="more" />
                  </div>
                  <div className="grid h-10 w-10 place-items-center rounded bg-[#24262d] text-sm font-black">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[16px] font-black">{name}</h3>
                    <p className="mt-1 text-[12px] text-[#aeb6c7]">
                      {sets} • {reps} • 90s descanso
                    </p>
                  </div>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </section>

        <SurfaceCard className="mt-5 border-dashed bg-transparent px-4 py-4 text-center">
          <AppIcon className="mx-auto h-5 w-5 text-[#aeb6c7]" name="plus" />
          <p className="mt-2 text-sm font-black uppercase text-[#b8bfce]">
            Adicionar exercício
          </p>
        </SurfaceCard>
      </div>

      <div className="fixed bottom-[74px] left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 bg-[#07080b] px-4 pb-2 pt-3">
        <Link
          className="flex h-[53px] w-full items-center justify-center gap-3 rounded bg-[#35bd91] text-[15px] font-black uppercase text-[#071018]"
          href="/workouts/lower-a"
        >
          <AppIcon className="h-5 w-5" name="check" strokeWidth={3} />
          Salvar Template
        </Link>
      </div>
    </MobileShell>
  );
}
