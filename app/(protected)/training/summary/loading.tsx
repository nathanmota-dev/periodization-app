import {
  Skeleton,
  SkeletonBodyMapCard,
  SkeletonFigures,
  SkeletonHero,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card } from "@/app/components/ui";

export default function TrainingSummaryLoading() {
  return (
    <SkeletonScreen active="training">
      <SkeletonHero className="min-h-[440px]!">
        <SkeletonFigures count={3} />
      </SkeletonHero>
      <div className="mt-3 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
        <Card className="divide-y divide-line px-4 sm:px-5">
          {Array.from({ length: 5 }, (_, index) => (
            <SkeletonRow className="py-4" key={index} />
          ))}
        </Card>
        <div className="grid gap-3">
          <SkeletonBodyMapCard />
          <div className="grid grid-cols-2 gap-2">
            <Skeleton className="h-14" />
            <Skeleton className="h-14" />
          </div>
        </div>
      </div>
    </SkeletonScreen>
  );
}
