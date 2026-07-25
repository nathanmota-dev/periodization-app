import Link from "next/link";

import {
  AppIcon,
  MobileShell,
  SurfaceCard,
} from "@/app/components/mobile-ui";

export default function ProgressIndexPage() {
  return (
    <MobileShell activeNav="exercise">
      <div className="px-4 pb-28 pt-6 lg:mx-auto lg:max-w-[1180px] lg:px-10 lg:pb-12 lg:pt-10">
        <header className="flex items-center gap-3">
          <Link
            aria-label="Voltar"
            className="grid h-8 w-8 place-items-center rounded-full bg-[#26272d] text-[#aeb6c7]"
            href="/exercise"
          >
            <AppIcon className="h-5 w-5" name="back" />
          </Link>
          <div>
            <h1 className="text-[22px] font-black leading-6 tracking-[-0.06em]">
              Progressão
            </h1>
            <p className="mt-0.5 text-xs font-black uppercase tracking-wider text-[#aeb6c7]">
              Selecione um exercício
            </p>
          </div>
        </header>

        <SurfaceCard className="mt-6 px-4 py-5">
          <h2 className="text-[18px] font-black">Nenhum exercício aberto</h2>
          <p className="mt-2 text-sm leading-5 text-[#aeb6c7]">
            Abra a biblioteca para escolher um exercício e ver carga, volume e
            histórico recente.
          </p>
          <Link
            className="mt-5 inline-flex h-11 items-center justify-center rounded bg-[#3268df] px-4 text-sm font-black uppercase text-[#071018]"
            href="/exercise"
          >
            Ir para Exercícios
          </Link>
        </SurfaceCard>
      </div>
    </MobileShell>
  );
}
