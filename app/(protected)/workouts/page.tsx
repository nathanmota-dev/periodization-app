import Link from "next/link";
import {
  AppIcon,
  cn,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

const templates = [
  {
    name: "Lower A",
    focus: "Foco em Quadríceps",
    exercises: "6 exercícios",
    duration: "65 min",
    validSets: "18 séries",
    accent: "border-l-[#2f7bff]",
  },
  {
    name: "Upper A",
    focus: "Peito & Costas",
    exercises: "7 exercícios",
    duration: "70 min",
    validSets: "18 séries",
    accent: "border-l-[#35bd91]",
  },
  {
    name: "Lower B",
    focus: "Posterior & Glúteo",
    exercises: "6 exercícios",
    duration: "62 min",
    validSets: "20 séries",
    accent: "border-l-[#c77dff]",
  },
  {
    name: "Push",
    focus: "Ombros, Peito & Tríceps",
    exercises: "5 exercícios",
    duration: "55 min",
    validSets: "16 séries",
    accent: "border-l-[#2f7bff]",
  },
];

export default function Workouts() {
  return (
    <MobileShell activeNav="workouts">
      <div className="px-4 pb-28 pt-5">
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

        <SurfaceCard className="mt-5 border-l-[3px] border-l-[#35bd91] bg-[#08100d] px-4 py-4">
          <div className="flex items-center justify-between">
            <div>
              <MiniLabel className="text-[#35bd91]">Em progresso</MiniLabel>
              <h2 className="mt-1 text-[18px] font-black">Lower A</h2>
              <p className="mt-1 text-sm text-[#aeb6c7]">
                3 de 6 exercícios completos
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

        <div className="flex justify-center my-5">
          <hr className="text-zinc-300 p-2" />
        </div>

        <section >
          {templates.map((template) => (
            <Link href="/workouts/lower-a" key={template.name}>
              <SurfaceCard
                className={cn(
                  "border-l-[3px] bg-[#08090c] px-4 py-4",
                  template.accent,
                )}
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

                <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                  {[
                    ["Exercícios", template.exercises],
                    ["Duração", template.duration],
                    ["Últ. séries", template.validSets],
                  ].map(([label, value]) => (
                    <div className="rounded-lg bg-[#111216] px-2 py-2" key={label}>
                      <p className="text-[10px] text-[#8f98aa]">{label}</p>
                      <p className="mt-1 text-[12px] font-black">{value}</p>
                    </div>
                  ))}
                </div>
              </SurfaceCard>
            </Link>
          ))}
        </section>
      </div>
    </MobileShell>
  );
}
