import {
  Skeleton,
  SkeletonBodyMapCard,
  SkeletonFigures,
  SkeletonHero,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card } from "@/app/components/ui";

export default function SessionDetailLoading() {
  return (
    <SkeletonScreen active="history">
      <Skeleton className="size-12" />
      <SkeletonHero className="mt-5 min-h-[240px]!">
        <SkeletonFigures count={3} />
      </SkeletonHero>

      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="grid gap-3">
          {Array.from({ length: 4 }, (_, index) => (
            <Card className="p-4 sm:p-5" key={index}>
              <SkeletonRow
                trailing={<Skeleton className="size-12 shrink-0" />}
              />
              <div className="mt-3 divide-y divide-line">
                {Array.from({ length: 3 }, (_, set) => (
                  <div
                    className="flex h-14 items-center justify-between"
                    key={set}
                  >
                    <Skeleton className="h-8 w-28" />
                    <Skeleton className="h-6 w-24" />
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
        <SkeletonBodyMapCard />
      </div>
    </SkeletonScreen>
  );
}
