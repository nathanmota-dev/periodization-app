import Link from "next/link";
import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "../../components/mobile-ui";

const exercises = [
  ["Hack Squat", "3 séries", "6-10 reps", "Top set + back-off"],
  ["Leg Press 45°", "3 séries", "10-15 reps", "Normal"],
  ["Mesa Flexora", "4 séries", "8-15 reps", "Feeder + top set"],
  ["Cadeira Extensora", "3 séries", "12-20 reps", "Drop set final"],
  ["Panturrilha", "4 séries", "10-15 reps", "Falha controlada"],
  ["Abdômen Cabo", "3 séries", "12-15 reps", "Normal"],
];

export default function WorkoutDetail() {
  return (
    <MobileShell activeNav="workouts">
      <div className="px-4 pb-44 pt-5">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              className="grid h-9 w-9 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
              href="/workouts"
            >
              <AppIcon className="h-5 w-5" name="back" />
            </Link>
            <div>
              <h1 className="text-[24px] font-black uppercase leading-7 tracking-[-0.06em]">
                Lower A
              </h1>
              <p className="text-xs font-black uppercase tracking-wide text-[#aeb6c7]">
                Foco em Quadríceps
              </p>
            </div>
          </div>

          <Link
            className="rounded bg-[#24262d] px-3 py-2 text-xs font-black uppercase text-[#b8bfce]"
            href="/workouts/new"
          >
            Editar
          </Link>
        </header>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            ["6", "Exercícios"],
            ["65", "Min est."],
            ["12.4t", "Últ. vol."],
          ].map(([value, label]) => (
            <SurfaceCard className="px-3 py-4 text-center" key={label}>
              <p className="text-[26px] font-black leading-none tracking-[-0.05em]">
                {value}
              </p>
              <p className="mt-2 text-[11px] font-black uppercase text-[#aeb6c7]">
                {label}
              </p>
            </SurfaceCard>
          ))}
        </section>

        <SurfaceCard className="mt-5 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-4 py-4">
          <MiniLabel className="text-[#2f7bff]">Última execução</MiniLabel>
          <div className="mt-2 flex items-end justify-between">
            <div>
              <p className="text-[20px] font-black">Qua, 12 Out</p>
              <p className="mt-1 text-sm text-[#aeb6c7]">
                22 séries válidas • 2 PRs
              </p>
            </div>
            <p className="font-mono text-[15px] font-black">10,150 kg</p>
          </div>
        </SurfaceCard>

        <section className="mt-6">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Exercícios Planejados
          </h2>

          <div className="mt-4 space-y-3">
            {exercises.map(([name, sets, reps, note], index) => (
              <SurfaceCard className="px-3 py-3" key={name}>
                <div className="flex items-center gap-3">
                  <div className="grid h-9 w-9 place-items-center rounded bg-[#24262d] text-sm font-black text-[#aeb6c7]">
                    {index + 1}
                  </div>
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-[16px] font-black">{name}</h3>
                    <p className="mt-1 text-[12px] text-[#aeb6c7]">
                      {sets} • {reps}
                    </p>
                  </div>
                  <span className="rounded bg-[#272930] px-2 py-1 text-[10px] font-black uppercase text-[#b8bfce]">
                    {note}
                  </span>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </section>
      </div>

      <div className="fixed bottom-[74px] left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 bg-[#07080b] px-4 pb-2 pt-3 shadow-[0_-24px_42px_rgba(47,123,255,0.14)]">
        <Link
          className="flex h-[53px] w-full items-center justify-center gap-3 rounded bg-[#3268df] text-[15px] font-black uppercase text-[#071018]"
          href="/training"
        >
          <AppIcon className="h-5 w-5" name="play" />
          Iniciar Lower A
        </Link>
      </div>
    </MobileShell>
  );
}
