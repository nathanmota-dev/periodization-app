import Link from "next/link";
import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

type ProgressHistoryItem = {
  date: string;
  sets: string;
  label: string;
  weight: string;
  pr: boolean;
  log?: string;
};

const history: ProgressHistoryItem[] = [
  {
    date: "Hoje",
    sets: "4 séries",
    label: "TOP SET",
    weight: "80 kg × 6",
    pr: true,
    log: "Top set subiu, mas a última rep perdeu amplitude. Repetir carga e fechar reps limpas antes de progredir.",
  },
  {
    date: "22 Out",
    sets: "4 séries",
    label: "TOP SET",
    weight: "80 kg × 5",
    pr: false,
    log: "Execução estável. Subir para 6 reps mantendo pausa curta no alongamento.",
  },
  {
    date: "15 Out",
    sets: "3 séries",
    label: "BACK OFF",
    weight: "75 kg × 8",
    pr: false,
  },
];

export default function Progress() {
  return (
    <MobileShell activeNav="history">
      <header className="flex h-[77px] items-center gap-3 border-b border-[#23242a] px-4">
        <Link
          aria-label="Voltar"
          className="grid h-8 w-8 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
          href="/history"
        >
          <AppIcon className="h-5 w-5" name="back" />
        </Link>

        <div>
          <h1 className="text-[22px] font-black leading-6 tracking-[-0.06em]">
            Mesa Flexora
          </h1>
          <p className="mt-0.5 text-xs font-black uppercase tracking-wider text-[#aeb6c7]">
            Posterior de Coxa • Máquina
          </p>
        </div>
      </header>

      <div className="px-4 pb-28 pt-5">
        <section className="grid grid-cols-3 gap-2">
          <SurfaceCard className="px-3 py-4">
            <div className="flex items-center gap-1.5 text-[#c77dff]">
              <AppIcon className="h-3.5 w-3.5" name="trophy" />
              <MiniLabel className="leading-3">Melhor Carga</MiniLabel>
            </div>
            <p className="mt-4 text-[23px] font-black leading-none tracking-[-0.05em]">
              80 kg
            </p>
          </SurfaceCard>

          <SurfaceCard className="px-3 py-4">
            <div className="flex items-center gap-1.5 text-[#2f7bff]">
              <AppIcon className="h-3.5 w-3.5" name="wave" />
              <MiniLabel className="leading-3">Melhor 1RM</MiniLabel>
            </div>
            <p className="mt-4 text-[23px] font-black leading-none tracking-[-0.05em]">
              92 kg
              <span className="ml-1 text-[11px] font-black text-[#aeb6c7]">
                Est.
              </span>
            </p>
          </SurfaceCard>

          <SurfaceCard className="px-3 py-4">
            <div className="flex items-center gap-1.5 text-[#31c48d]">
              <AppIcon className="h-3.5 w-3.5" name="chart" />
              <MiniLabel className="leading-3">Vol. Total</MiniLabel>
            </div>
            <p className="mt-4 text-[23px] font-black leading-none tracking-[-0.05em]">
              1.8t
              <span className="ml-1 text-[11px] font-black text-[#aeb6c7]">
                Últ. Treino
              </span>
            </p>
          </SurfaceCard>
        </section>

        <section className="mt-7">
          <div className="flex items-center justify-between">
            <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
              Progressão de Carga
            </h2>
            <div className="flex rounded bg-[#272930] p-1 text-[12px] font-black">
              <button className="rounded bg-[#07080b] px-4 py-2 text-white">
                Carga
              </button>
              <button className="px-4 py-2 text-[#b8bfce]">Volume</button>
            </div>
          </div>

          <SurfaceCard className="mt-4 overflow-hidden bg-[#08090c] px-3 py-4">
            <svg
              aria-label="Gráfico mockado de progressão de carga"
              className="h-[205px] w-full"
              role="img"
              viewBox="0 0 320 205"
            >
              <defs>
                <linearGradient id="loadArea" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#2f7bff" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#2f7bff" stopOpacity="0.05" />
                </linearGradient>
              </defs>

              {[34, 76, 118, 160].map((y) => (
                <line
                  key={y}
                  stroke="#1c2432"
                  strokeDasharray="3 5"
                  strokeWidth="1"
                  x1="44"
                  x2="308"
                  y1={y}
                  y2={y}
                />
              ))}

              <text fill="#b8c7e8" fontSize="11" x="8" y="38">
                85
              </text>
              <text fill="#b8c7e8" fontSize="11" x="8" y="80">
                74
              </text>
              <text fill="#b8c7e8" fontSize="11" x="8" y="122">
                67
              </text>
              <text fill="#b8c7e8" fontSize="11" x="8" y="164">
                60
              </text>

              <path
                d="M44 126 H84 C96 126 99 92 118 92 H161 C178 92 181 58 202 58 H250 C264 58 267 25 290 25 H308 V178 H44 Z"
                fill="url(#loadArea)"
              />
              <path
                d="M44 126 H84 C96 126 99 92 118 92 H161 C178 92 181 58 202 58 H250 C264 58 267 25 290 25 H308"
                fill="none"
                stroke="#2f7bff"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="3"
              />

              {[
                ["10 Set", 44],
                ["17 Set", 92],
                ["24 Set", 142],
                ["01 Out", 192],
                ["08 Out", 238],
                ["15 Out", 282],
              ].map(([label, x]) => (
                <text
                  fill="#b8c7e8"
                  fontSize="10"
                  key={label}
                  textAnchor="middle"
                  x={x}
                  y="190"
                >
                  {label}
                </text>
              ))}
              <text fill="#ffffff" fontSize="10" textAnchor="end" x="310" y="190">
                Hoje
              </text>
            </svg>
          </SurfaceCard>
        </section>

        <section className="mt-7">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Histórico Recente
          </h2>

          <div className="mt-4 space-y-3">
            {history.map((item) => (
              <SurfaceCard
                className="px-3 py-3"
                key={item.date}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="grid h-[52px] w-[52px] place-items-center rounded bg-[#26272d] text-center text-[#d9dde8]">
                      <AppIcon className="mx-auto h-4 w-4" name="calendar" />
                      <span className="text-[10px] font-black">
                        {item.date}
                      </span>
                    </div>
                    <div>
                      <h3 className="text-[16px] font-black leading-5">
                        {item.date}
                      </h3>
                      <p className="text-[13px] text-[#b8bfce]">{item.sets}</p>
                    </div>
                  </div>

                  <div className="text-right">
                    <p className="text-[10px] font-black uppercase text-[#b8bfce]">
                      {item.label}
                    </p>
                    <div className="mt-2 flex items-center justify-end gap-2">
                      {item.pr && (
                        <span className="rounded bg-[#35124c] px-2 py-1 text-[10px] font-black text-[#c77dff]">
                          PR
                        </span>
                      )}
                      <span className="font-mono text-[15px] font-black tracking-wide">
                        {item.weight}
                      </span>
                    </div>
                  </div>
                </div>

                {item.log && (
                  <div className="mt-3 border-t border-[#24262d] pt-3">
                    <p className="text-[11px] font-black uppercase tracking-wide text-[#7f9bd2]">
                      Log
                    </p>
                    <p className="mt-1 text-[13px] leading-5 text-[#d9deea]">
                      {item.log}
                    </p>
                  </div>
                )}
              </SurfaceCard>
            ))}
          </div>
        </section>
      </div>
    </MobileShell>
  );
}
