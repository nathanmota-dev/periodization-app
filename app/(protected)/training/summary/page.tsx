import Link from "next/link";
import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

const exercises = [
  ["Hack Squat", "3 séries feitas", "2 válidas", "1 PR"],
  ["Leg Press 45°", "3 séries feitas", "3 válidas", ""],
  ["Mesa Flexora", "4 séries feitas", "2 válidas", "PR"],
  ["Cadeira Extensora", "3 séries feitas", "3 válidas", ""],
];

export default function TrainingSummary() {
  return (
    <MobileShell activeNav="workouts">
      <div className="px-4 pb-28 pt-7">
        <header className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-[#35bd91] text-[#071018] shadow-[0_0_34px_rgba(49,196,141,0.3)]">
            <AppIcon className="h-7 w-7" name="check" strokeWidth={3} />
          </div>
          <h1 className="mt-4 text-[30px] font-black leading-8 tracking-[-0.07em]">
            Treino Finalizado
          </h1>
          <p className="mt-2 text-[15px] text-[#aeb6c7]">
            Lower A • Hoje às 19:42
          </p>
        </header>

        <section className="mt-6 grid grid-cols-3 gap-2">
          {[
            ["18", "Séries válidas"],
            ["68", "Min"],
            ["22", "Séries"],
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

        <SurfaceCard className="mt-5 border-l-[3px] border-l-[#c77dff] bg-[#0d0812] px-4 py-4">
          <MiniLabel className="text-[#c77dff]">Recordes</MiniLabel>
          <h2 className="mt-2 text-[20px] font-black">2 novos PRs</h2>
          <p className="mt-1 text-sm text-[#aeb6c7]">
            Mesa Flexora 80 kg × 6 e Hack Squat 120 kg × 8.
          </p>
        </SurfaceCard>

        <section className="mt-6">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Resumo por exercício
          </h2>

          <div className="mt-4 space-y-3">
            {exercises.map(([name, sets, validSets, pr]) => (
              <SurfaceCard
                className="flex items-center justify-between px-4 py-3"
                key={name}
              >
                <div>
                  <h3 className="text-[16px] font-black">{name}</h3>
                  <p className="mt-1 text-[12px] text-[#aeb6c7]">{sets}</p>
                </div>
                <div className="text-right">
                  {pr && (
                    <span className="rounded bg-[#35124c] px-2 py-0.5 text-[10px] font-black text-[#c77dff]">
                      {pr}
                    </span>
                  )}
                  <p className="mt-1 font-mono text-[14px] font-black">
                    {validSets}
                  </p>
                </div>
              </SurfaceCard>
            ))}
          </div>
        </section>

        <div className="mt-6 grid grid-cols-2 gap-3">
          <Link
            className="flex h-12 items-center justify-center rounded border border-[#30323a] bg-[#111216] text-sm font-black uppercase text-white"
            href="/history/lower-a"
          >
            Ver sessão
          </Link>
          <Link
            className="flex h-12 items-center justify-center rounded bg-[#3268df] text-sm font-black uppercase text-[#071018]"
            href="/dashboard"
          >
            Início
          </Link>
        </div>
      </div>
    </MobileShell>
  );
}
