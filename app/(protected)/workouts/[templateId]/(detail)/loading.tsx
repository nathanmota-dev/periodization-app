import {
  Skeleton,
  SkeletonBodyMapCard,
  SkeletonFigures,
  SkeletonHero,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card, SectionHeading } from "@/app/components/ui";

export default function WorkoutTemplateDetailLoading() {
  return (
    <SkeletonScreen active="workouts">
      <div className="flex items-center justify-between gap-3">
        <Skeleton className="size-12" />
        <div className="flex gap-2">
          <Skeleton className="h-12 w-28" />
          <Skeleton className="size-12" />
        </div>
      </div>

      <SkeletonHero className="mt-5">
        <SkeletonFigures count={2} />
        <Skeleton className="h-14 w-full sm:w-48" />
      </SkeletonHero>

      <div className="mt-8 grid grid-cols-1 items-start gap-x-3 gap-y-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section>
          <SectionHeading>Exercícios</SectionHeading>
          <Card className="mt-3 divide-y divide-line px-4 sm:px-5">
            {Array.from({ length: 6 }, (_, index) => (
              <SkeletonRow
                className="py-4"
                key={index}
                trailing={<Skeleton className="h-6 w-14" />}
              />
            ))}
          </Card>
        </section>
        <SkeletonBodyMapCard />
      </div>
    </SkeletonScreen>
  );
}
