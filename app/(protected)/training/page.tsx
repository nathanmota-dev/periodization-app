import Link from "next/link";
import { AppIcon, cn, MobileShell } from "@/app/components/mobile-ui";

const setRows = [
  {
    type: "W",
    typeClass: "bg-[#2f3036] text-[#d3d7df]",
    load: "30",
    reps: "15",
    series: "1",
    checkClass: "bg-[#35c995] text-[#071018]",
  },
  {
    type: "F",
    typeClass: "border border-[#1f4c91] bg-[#0f2a52] text-[#62a2ff]",
    load: "50",
    reps: "10",
    series: "2",
    checkClass: "bg-[#35c995] text-[#071018]",
    selectedText: true,
  },
  {
    type: "T",
    typeClass: "border border-[#62318c] bg-[#35124c] text-[#d782ff]",
    load: "70",
    reps: "8",
    series: "3",
    checkClass: "bg-[#35c995] text-[#071018]",
  },
  {
    type: "B",
    typeClass: "border border-[#6d3cab] bg-[#2b185c] text-[#c084fc]",
    load: "55",
    reps: "12",
    series: "4",
    checkClass: "bg-[#3268df] text-[#071018]",
    active: true,
  },
  {
    type: "N",
    typeClass: "border border-[#0d664f] bg-[#063528] text-[#31c48d]",
    load: "55",
    reps: "10",
    series: "5",
    checkClass: "bg-[#2f3036] text-[#aeb6c7]",
  },
];

const previousExerciseLog =
  "60 kg x 8 saiu com a amplitude curta nas duas últimas reps. Repetir a carga e melhorar o controle antes de buscar 9 reps.";

export default function Training() {
  return (
    <MobileShell activeNav="workouts">
      <header className="flex h-[69px] items-center justify-between border-b border-[#23242a] px-4">
        <div className="flex items-center gap-3">
          <h1 className="text-[19px] font-black uppercase leading-none tracking-[-0.04em]">
            LOWER A
          </h1>
          <span className="flex items-center gap-1 rounded border border-[#174789] bg-[#071c3d] px-2 py-1 font-mono text-[12px] text-[#2f7bff]">
            <AppIcon className="h-3.5 w-3.5" name="timer" />
            00:42:13
          </span>
        </div>

        <button aria-label="Mais opções" className="p-2 text-[#aeb6c7]">
          <AppIcon className="h-5 w-5" name="more" />
        </button>
      </header>

      <div className="px-4 pb-44 pt-4">
        <section className="relative">
          <div>
            <p className="text-xs font-black uppercase tracking-wide text-[#2f7bff]">
              Exercício 3 de 6
            </p>
            <h2 className="mt-2 text-[30px] font-black leading-8 tracking-[-0.07em]">
              Mesa Flexora
            </h2>
            <p className="mt-1 text-[14px] text-[#aeb6c7]">
              Última vez:{" "}
              <span className="font-black text-white">60 kg × 8</span>
            </p>
            <div className="mt-3 rounded-md border border-[#2a2c33] bg-[#101116] px-3 py-2">
              <p className="text-[11px] font-black uppercase tracking-wide text-[#7f9bd2]">
                Log anterior
              </p>
              <p className="mt-1 text-[13px] leading-5 text-[#d9deea]">
                {previousExerciseLog}
              </p>
            </div>
          </div>

          <Link
            aria-label="Histórico do exercício"
            className="absolute right-0 top-0 grid h-10 w-10 place-items-center rounded-full bg-[#2a2b30] text-[#9fa5b3]"
            href="/progress"
          >
            <AppIcon className="h-5 w-5" name="history" />
          </Link>
        </section>

        <section className="mt-5 overflow-hidden rounded-xl border border-[#282a31] bg-[#111216]">
          <div className="grid grid-cols-[48px_64px_64px_1fr_48px] border-b border-[#282a31] px-4 py-3 text-center text-[11px] font-black uppercase tracking-wide text-[#aeb6c7]">
            <span>Tipo</span>
            <span>Carga (kg)</span>
            <span>Reps</span>
            <span>Série</span>
            <span />
          </div>

          {setRows.map((row) => (
            <div
              className={cn(
                "grid grid-cols-[48px_64px_64px_1fr_48px] items-center border-b border-[#24262d] px-4 py-3 text-center last:border-b-0",
                row.active && "bg-[#191a20]",
              )}
              key={row.series}
            >
              <div className="flex justify-center">
                <span
                  className={cn(
                    "grid h-6 min-w-6 place-items-center rounded text-[11px] font-black",
                    row.typeClass,
                  )}
                >
                  {row.type}
                </span>
              </div>

              <div
                className={cn(
                  "mx-auto grid h-10 w-14 place-items-center rounded border bg-[#07080b] text-[16px] font-black",
                  row.active ? "border-white" : "border-[#30323a]",
                )}
              >
                <span className={row.selectedText ? "bg-[#2f7bff]" : ""}>
                  {row.load}
                </span>
              </div>

              <div
                className={cn(
                  "mx-auto grid h-10 w-14 place-items-center rounded border bg-[#07080b] text-[16px] font-black",
                  row.active ? "border-white" : "border-[#30323a]",
                )}
              >
                {row.reps}
              </div>

              <span className="text-[16px] font-black text-[#aeb6c7]">
                {row.series}
              </span>

              <div className="flex justify-end">
                <button
                  aria-label={`Concluir série ${row.series}`}
                  className={cn(
                    "grid h-9 w-9 place-items-center rounded-md",
                    row.checkClass,
                  )}
                >
                  <AppIcon className="h-5 w-5" name="check" strokeWidth={3} />
                </button>
              </div>
            </div>
          ))}
        </section>

        <button className="mt-3 flex h-12 w-full items-center justify-center gap-3 rounded-md border border-dashed border-[#333640] bg-transparent text-sm font-black uppercase text-[#b8bfce]">
          <AppIcon className="h-4 w-4" name="plus" />
          Adicionar Série
        </button>

        <section className="mt-4">
          <div className="mb-2 flex items-center justify-between">
            <label
              className="text-[12px] font-black uppercase tracking-wide text-[#d9deea]"
              htmlFor="exercise-log"
            >
              Log do exercício
            </label>
            <span className="text-[11px] font-black uppercase tracking-wide text-[#747b8c]">
              Opcional
            </span>
          </div>
          <textarea
            className="min-h-28 w-full resize-none rounded-md border border-[#30323a] bg-[#0b0c10] px-3 py-3 text-[15px] leading-5 text-white outline-none placeholder:text-[#6f7584] focus:border-white"
            id="exercise-log"
            placeholder="Ex.: manter 60 kg e melhorar amplitude antes de tentar mais reps."
            rows={4}
          />
        </section>
      </div>

      <div className="fixed bottom-[74px] left-1/2 z-40 w-full max-w-[390px] -translate-x-1/2 bg-[#07080b] px-4 pb-2 pt-3 shadow-[0_-24px_42px_rgba(49,196,141,0.16)]">
        <Link
          className="flex h-[53px] w-full items-center justify-center gap-3 rounded bg-[#35bd91] text-[16px] font-black uppercase text-[#071018]"
          href="/training/summary"
        >
          <AppIcon className="h-5 w-5" name="check" strokeWidth={3} />
          Finalizar Treino
        </Link>
      </div>
    </MobileShell>
  );
}
