import {
  Skeleton,
  SkeletonFigures,
  SkeletonHero,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card, SectionHeading } from "@/app/components/ui";

export default function DashboardLoading() {
  return (
    <SkeletonScreen active="dashboard">
      <div className="flex items-center justify-between gap-4">
        <Skeleton className="h-9 w-56" />
        <Skeleton className="size-12 lg:hidden" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-3 lg:mt-8 lg:grid-cols-[minmax(0,1.5fr)_minmax(340px,1fr)]">
        <SkeletonHero className="lg:min-h-[420px]!">
          <SkeletonFigures count={2} />
          <Skeleton className="h-14 w-full sm:w-48" />
        </SkeletonHero>
        <Card className="flex flex-col p-6">
          <h2 className="type-heading">Esta semana</h2>
          <div className="mt-14 grid grid-cols-7 gap-1.5">
            {Array.from({ length: 7 }, (_, index) => (
              <Skeleton
                className="mx-auto aspect-square w-full max-w-11"
                key={index}
              />
            ))}
          </div>
          <div className="mt-6 flex flex-1 items-end justify-between gap-5">
            <SkeletonFigures className="flex-col" count={2} />
            <Skeleton className="h-[210px] w-40 rounded-tile! lg:h-[232px]" />
          </div>
        </Card>
      </div>

      <section className="mt-9">
        <SectionHeading>Últimos treinos</SectionHeading>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 3 }, (_, index) => (
            <SkeletonRow
              className="rounded-card bg-surface p-4"
              key={index}
              mediaClassName="size-12"
            />
          ))}
        </div>
      </section>
    </SkeletonScreen>
  );
}
