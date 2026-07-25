import Link from "next/link";
import {
  AppIcon,
  MiniLabel,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

const muscleSets = [
  ["Quadríceps", "34%", "w-[34%]", "#2f7bff"],
  ["Costas", "27%", "w-[27%]", "#35bd91"],
  ["Peito", "22%", "w-[22%]", "#c77dff"],
  ["Posterior", "17%", "w-[17%]", "#fb923c"],
];

export default function Stats() {
  return (
    <MobileShell activeNav="stats">
      <div className="px-4 pb-28 pt-5 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-[25px] font-black leading-7 tracking-[-0.06em]">
              Estatísticas
            </h1>
            <p className="mt-1 text-[14px] text-[#aeb6c7]">
              Visão geral mockada da semana.
            </p>
          </div>
          <Link
            className="grid h-10 w-10 place-items-center rounded-full bg-[#24262d] text-[#aeb6c7]"
            href="/dashboard"
          >
            <AppIcon className="h-5 w-5" name="back" />
          </Link>
        </header>

        <section className="mt-5 grid grid-cols-2 gap-3">
          <SurfaceCard className="px-4 py-4">
            <div className="flex items-center gap-2 text-[#aeb6c7]">
              <AppIcon className="h-4 w-4" name="pulse" />
              <MiniLabel>Frequência</MiniLabel>
            </div>
            <p className="mt-2 text-[34px] font-black leading-none tracking-[-0.05em]">
              4<span className="text-[15px] text-[#aeb6c7]"> / 5 d</span>
            </p>
          </SurfaceCard>

          <SurfaceCard className="px-4 py-4">
            <div className="flex items-center gap-2 text-[#aeb6c7]">
              <AppIcon className="h-4 w-4" name="trend" />
              <MiniLabel>Séries válidas</MiniLabel>
            </div>
            <p className="mt-2 text-[34px] font-black leading-none tracking-[-0.05em]">
              72<span className="text-[15px] text-[#aeb6c7]"> séries</span>
            </p>
          </SurfaceCard>
        </section>

        <div className="lg:grid lg:grid-cols-2 lg:items-start lg:gap-6">
        <SurfaceCard className="mt-5 overflow-hidden bg-[#08090c] px-3 py-4 lg:mt-8">
          <div className="mb-3 flex items-center justify-between px-1">
            <h2 className="text-[18px] font-black">Séries válidas semanais</h2>
            <span className="text-xs font-black text-[#35bd91]">+12%</span>
          </div>

          <svg
            aria-label="Gráfico mockado de séries válidas semanais"
            className="h-[160px] w-full"
            role="img"
            viewBox="0 0 320 160"
          >
            {[34, 70, 106].map((y) => (
              <line
                key={y}
                stroke="#1c2432"
                strokeDasharray="3 5"
                strokeWidth="1"
                x1="12"
                x2="308"
                y1={y}
                y2={y}
              />
            ))}
            {[42, 88, 134, 180, 226, 272].map((x, index) => {
              const heights = [56, 82, 44, 96, 70, 116];
              const colors = ["#2f7bff", "#35bd91", "#2f7bff", "#c77dff", "#2f7bff", "#35bd91"];

              return (
                <rect
                  fill={colors[index]}
                  height={heights[index]}
                  key={x}
                  rx="6"
                  width="24"
                  x={x}
                  y={132 - heights[index]}
                />
              );
            })}
          </svg>
        </SurfaceCard>

        <section className="mt-6 lg:mt-8">
          <h2 className="text-[20px] font-black leading-6 tracking-[-0.04em]">
            Séries por grupo
          </h2>
          <SurfaceCard className="mt-4 px-4 py-4">
            <div className="space-y-4">
              {muscleSets.map(([name, value, widthClass, color]) => (
                <div key={name}>
                  <div className="mb-2 flex justify-between text-sm">
                    <span className="font-black">{name}</span>
                    <span className="font-mono font-black text-[#aeb6c7]">
                      {value}
                    </span>
                  </div>
                  <div className="h-2 rounded-full bg-[#24262d]">
                    <div
                      className={`${widthClass} h-2 rounded-full`}
                      style={{ backgroundColor: color }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </SurfaceCard>
        </section>

        <SurfaceCard className="mt-5 border-l-[3px] border-l-[#c77dff] bg-[#0d0812] px-4 py-4">
          <MiniLabel className="text-[#c77dff]">PR recente</MiniLabel>
          <h2 className="mt-2 text-[18px] font-black">Mesa Flexora</h2>
          <p className="mt-1 font-mono text-[15px] font-black">80 kg × 6</p>
        </SurfaceCard>
        </div>
      </div>
    </MobileShell>
  );
}
