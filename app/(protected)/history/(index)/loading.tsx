import {
  Skeleton,
  SkeletonFigures,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card, PageHeader } from "@/app/components/ui";

export default function HistoryLoading() {
  return (
    <SkeletonScreen active="history">
      <PageHeader
        actions={<Skeleton className="h-12 w-40" />}
        title="Histórico"
      />
      <Skeleton className="mt-6 h-12 sm:max-w-[440px]" />
      <Card className="mt-3 grid gap-x-10 gap-y-7 p-6 lg:grid-cols-[auto_minmax(0,1fr)] lg:items-center">
        <SkeletonFigures className="lg:flex-col" count={3} />
        <Skeleton className="h-[150px] rounded-tile!" />
      </Card>
      <Skeleton className="mt-9 h-6 w-32" />
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        {Array.from({ length: 4 }, (_, index) => (
          <SkeletonRow
            className="rounded-card bg-surface p-4"
            key={index}
            mediaClassName="size-12"
            trailing={<Skeleton className="h-6 w-16" />}
          />
        ))}
      </div>
    </SkeletonScreen>
  );
}
