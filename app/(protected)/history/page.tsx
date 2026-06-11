import Link from "next/link";
import {
  AppIcon,
  cn,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

const sessions = [
  {
    name: "Lower A",
    date: "Hoje",
    focus: "Quadríceps",
    validSets: "18 séries",
    duration: "68 min",
    pr: "2 PR",
  },
  {
    name: "Upper A",
    date: "Ontem",
    focus: "Peito & Costas",
    validSets: "18 séries",
    duration: "62 min",
    pr: "2 PR",
  },
  {
    name: "Lower B",
    date: "Qua, 12 Out",
    focus: "Posterior & Glúteo",
    validSets: "20 séries",
    duration: "64 min",
    pr: "1 PR",
  },
  {
    name: "Push",
    date: "Seg, 10 Out",
    focus: "Ombros & Tríceps",
    validSets: "16 séries",
    duration: "55 min",
    pr: "3 PR",
  },
];

export default function History() {
  return (
    <MobileShell activeNav="history">
      <div className="px-4 pb-28 pt-5">
        <header className="flex items-start justify-between">
          <div>
            <h1 className="text-[25px] font-black leading-7 tracking-[-0.06em]">
              Histórico
            </h1>
            <p className="mt-1 text-[14px] text-[#aeb6c7]">
              Revise sessões e encontre progresso.
            </p>
          </div>

          <Link
            className="grid h-10 w-10 place-items-center rounded-full bg-[#24262d] text-[#aeb6c7]"
            href="/stats"
          >
            <AppIcon className="h-5 w-5" name="chart" />
          </Link>
        </header>

        <section className="mt-5 grid grid-cols-3 gap-2">
          {[
            ["4", "Semana"],
            ["72", "Séries válidas"],
            ["6", "PRs"],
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

        <div className="mt-5 flex flex-wrap gap-2">
          {["7 dias", "30 dias", "Este mês", "Todos"].map((filter, index) => (
            <button
              className={cn(
                "h-9 rounded-full px-5 text-[14px] font-black",
                index === 0
                  ? "bg-white text-[#07080b]"
                  : "bg-[#24262d] text-[#b8bfce]",
              )}
              key={filter}
            >
              {filter}
            </button>
          ))}
        </div>

        <section className="mt-5 space-y-3">
          {sessions.map((session) => (
            <Link href="/history/lower-a" key={`${session.name}-${session.date}`}>
              <SurfaceCard className="px-4 py-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-[18px] font-black uppercase">
                        {session.name}
                      </h2>
                      <span className="rounded bg-[#35124c] px-2 py-0.5 text-[10px] font-black text-[#c77dff]">
                        ↗ {session.pr}
                      </span>
                    </div>
                    <p className="mt-1 text-[13px] text-[#aeb6c7]">
                      {session.focus} • {session.duration}
                    </p>
                  </div>

                  <div className="text-right">
                    <p className="font-mono text-[14px] font-black">
                      {session.validSets}
                    </p>
                    <p className="mt-1 text-[12px] text-[#aeb6c7]">
                      {session.date}
                    </p>
                  </div>
                </div>
              </SurfaceCard>
            </Link>
          ))}
        </section>

        <SurfaceCard className="mt-5 border-l-[3px] border-l-[#2f7bff] bg-[#08090c] px-4 py-4">
          <MiniLabel className="text-[#2f7bff]">Atalho</MiniLabel>
          <div className="mt-2 flex items-center justify-between gap-4">
            <div>
              <h2 className="text-[18px] font-black">Ver evolução da Mesa</h2>
              <p className="mt-1 text-sm text-[#aeb6c7]">
                Último top set: 80 kg × 6.
              </p>
            </div>
            <Link
              className="rounded bg-[#3268df] px-3 py-2 text-xs font-black uppercase text-[#071018]"
              href="/progress"
            >
              Abrir
            </Link>
          </div>
        </SurfaceCard>
      </div>
    </MobileShell>
  );
}
