import Link from "next/link";
import {
  AppIcon,
  cn,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

type ExerciseBlock = {
  name: string;
  validSets: string;
  highlight?: boolean;
  log?: string;
  sets: Array<[string, string, string]>;
};

const exerciseBlocks: ExerciseBlock[] = [
  {
    name: "Hack Squat",
    validSets: "2 séries válidas",
    sets: [
      ["F", "70", "10"],
      ["T", "120", "8"],
      ["B", "100", "10"],
    ],
  },
  {
    name: "Mesa Flexora",
    validSets: "2 séries válidas",
    highlight: true,
    log: "Top set subiu para 80 kg x 6, mas a última rep perdeu amplitude. Repetir a carga e fechar reps limpas antes de progredir.",
    sets: [
      ["W", "30", "15"],
      ["F", "50", "10"],
      ["T", "80", "6"],
      ["B", "65", "10"],
    ],
  },
  {
    name: "Cadeira Extensora",
    validSets: "3 séries válidas",
    sets: [
      ["N", "55", "15"],
      ["N", "60", "12"],
      ["D", "45", "18"],
    ],
  },
];

const typeStyles: Record<string, string> = {
  W: "bg-[#2f3036] text-[#d3d7df]",
  F: "border border-[#1f4c91] bg-[#0f2a52] text-[#62a2ff]",
  T: "border border-[#62318c] bg-[#35124c] text-[#d782ff]",
  B: "border border-[#6d3cab] bg-[#2b185c] text-[#c084fc]",
  N: "border border-[#0d664f] bg-[#063528] text-[#31c48d]",
  D: "border border-[#7c2d12] bg-[#34140a] text-[#fb923c]",
};

export default function SessionDetail() {
  return (
    <MobileShell activeNav="history">
      <div className="px-4 pb-28 pt-5">
        <header className="flex items-center gap-3">
          <Link
            className="grid h-9 w-9 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
            href="/history"
          >
            <AppIcon className="h-5 w-5" name="back" />
          </Link>
          <div>
            <h1 className="text-[24px] font-black uppercase leading-7 tracking-[-0.06em]">
              Lower A
            </h1>
            <p className="text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
              Hoje • 68 min • 18 séries válidas
            </p>
          </div>
        </header>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            ["18", "Séries válidas"],
            ["2", "PRs"],
            ["6", "Exercícios"],
          ].map(([value, label]) => (
            <SurfaceCard className="px-3 py-4 text-center" key={label}>
              <p className="text-[25px] font-black leading-none tracking-[-0.05em]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-black uppercase text-[#aeb6c7]">
                {label}
              </p>
            </SurfaceCard>
          ))}
        </section>

        <section className="mt-6 space-y-4">
          {exerciseBlocks.map((exercise) => (
            <SurfaceCard
              className={cn(
                "overflow-hidden bg-[#08090c]",
                exercise.highlight && "border-[#2f7bff]",
              )}
              key={exercise.name}
            >
              <div className="flex items-center justify-between border-b border-[#24262d] px-4 py-3">
                <div>
                  <h2 className="text-[17px] font-black">{exercise.name}</h2>
                  <p className="mt-1 text-[12px] text-[#aeb6c7]">
                    {exercise.validSets}
                  </p>
                </div>
                {exercise.highlight ? (
                  <Link
                    className="rounded bg-[#3268df] px-3 py-2 text-xs font-black uppercase text-[#071018]"
                    href="/progress"
                  >
                    Progresso
                  </Link>
                ) : (
                  <AppIcon className="h-5 w-5 text-[#aeb6c7]" name="dumbbell" />
                )}
              </div>

              {exercise.log && (
                <div className="border-b border-[#24262d] bg-[#10131a] px-4 py-3">
                  <p className="text-[11px] font-black uppercase tracking-wide text-[#7f9bd2]">
                    Log do exercício
                  </p>
                  <p className="mt-1 text-[13px] leading-5 text-[#d9deea]">
                    {exercise.log}
                  </p>
                </div>
              )}

              <div className="grid grid-cols-[44px_1fr_1fr_44px] px-4 py-2 text-center text-[11px] font-black uppercase tracking-wide text-[#aeb6c7]">
                <span>Tipo</span>
                <span>Carga</span>
                <span>Reps</span>
                <span>OK</span>
              </div>

              {exercise.sets.map(([type, load, reps], index) => (
                <div
                  className="grid grid-cols-[44px_1fr_1fr_44px] items-center border-t border-[#1f2128] px-4 py-3 text-center"
                  key={`${type}-${load}-${reps}-${index}`}
                >
                  <div className="flex justify-center">
                    <span
                      className={cn(
                        "grid h-6 min-w-6 place-items-center rounded text-[11px] font-black",
                        typeStyles[type],
                      )}
                    >
                      {type}
                    </span>
                  </div>
                  <span className="font-mono text-[15px] font-black">
                    {load} kg
                  </span>
                  <span className="font-mono text-[15px] font-black">
                    {reps}
                  </span>
                  <div className="grid h-7 w-7 place-items-center rounded bg-[#35bd91] text-[#071018]">
                    <AppIcon className="h-4 w-4" name="check" strokeWidth={3} />
                  </div>
                </div>
              ))}
            </SurfaceCard>
          ))}
        </section>
      </div>
    </MobileShell>
  );
}
