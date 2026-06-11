import Link from "next/link";
import { AppIcon, cn, MobileShell } from "@/app/components/mobile-ui";

const filters = ["Todos", "Peito", "Costas", "Ombros", "Bíceps"];

const exercises = [
  {
    name: "Mesa Flexora",
    group: "Posterior de Coxa",
    equipment: "Máquina",
    favorite: true,
  },
  {
    name: "Hack Squat",
    group: "Quadríceps",
    equipment: "Máquina",
    favorite: true,
  },
  {
    name: "Agachamento Livre",
    group: "Pernas",
    equipment: "Barra",
    favorite: false,
  },
  {
    name: "Supino Inclinado",
    group: "Peito",
    equipment: "Halteres",
    favorite: true,
  },
  {
    name: "Supino Reto",
    group: "Peito",
    equipment: "Barra",
    favorite: false,
  },
  {
    name: "Puxada Frontal",
    group: "Costas",
    equipment: "Cabo",
    favorite: true,
  },
  {
    name: "Remada Curvada",
    group: "Costas",
    equipment: "Barra",
    favorite: false,
  },
  {
    name: "Elevação Lateral",
    group: "Ombros",
    equipment: "Halteres",
    favorite: true,
  },
];

export default function Exercise() {
  return (
    <MobileShell activeNav="exercise">
      <div className="px-4 pb-28 pt-5">
        <h1 className="text-[24px] font-black leading-7 tracking-[-0.06em]">
          Exercícios
        </h1>

        <div className="mt-5 flex h-12 items-center gap-3 rounded-md bg-[#191a1f] px-3 text-[#aeb6c7]">
          <AppIcon className="h-5 w-5" name="search" />
          <span className="text-[15px]">Buscar exercício...</span>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          {filters.map((filter, index) => (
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

        <section className="mt-5 space-y-7">
          {exercises.map((exercise) => (
            <Link
              className="flex items-center gap-4"
              href="/progress"
              key={exercise.name}
            >
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded bg-[#24262d] text-[#b8bfce]">
                <AppIcon className="h-6 w-6" name="dumbbell" />
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="truncate text-[17px] font-black leading-5 tracking-[-0.03em]">
                  {exercise.name}
                </h2>
                <div className="mt-1 flex min-w-0 items-center gap-2 text-[12px] text-[#aeb6c7]">
                  <span className="truncate">{exercise.group}</span>
                  <span className="text-[#555966]">•</span>
                  <span className="rounded bg-[#2a2c33] px-1.5 py-0.5 text-[10px] font-black uppercase text-[#b8bfce]">
                    {exercise.equipment}
                  </span>
                </div>
              </div>

              <span
                aria-label={`${exercise.favorite ? "Remover" : "Adicionar"} favorito`}
                className={cn(
                  "grid h-9 w-9 shrink-0 place-items-center",
                  exercise.favorite ? "text-[#2f7bff]" : "text-[#3a3d46]",
                )}
              >
                <AppIcon
                  className="h-5 w-5"
                  name={exercise.favorite ? "heartFilled" : "heart"}
                />
              </span>
            </Link>
          ))}
        </section>
      </div>
    </MobileShell>
  );
}
