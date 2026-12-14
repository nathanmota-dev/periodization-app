import {
  Skeleton,
  SkeletonFigures,
  SkeletonRow,
  SkeletonScreen,
} from "@/app/components/skeleton";
import { Card, PageHeader } from "@/app/components/ui";

export default function ProfileLoading() {
  return (
    <SkeletonScreen active="profile">
      <PageHeader title="Perfil" />
      <div className="mt-7 grid grid-cols-1 items-start gap-3 lg:grid-cols-[minmax(0,1.3fr)_minmax(320px,1fr)]">
        <Card className="p-6">
          <SkeletonRow className="gap-5!" mediaClassName="size-20" />
          <SkeletonFigures className="mt-8" count={3} />
        </Card>
        <div className="grid gap-3">
          <Card className="p-5">
            <Skeleton className="h-6 w-32" />
          </Card>
          <Card className="divide-y divide-line px-5">
            {Array.from({ length: 2 }, (_, index) => (
              <div
                className="flex items-center justify-between gap-4 py-4"
                key={index}
              >
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-5 w-20" />
              </div>
            ))}
          </Card>
          <Skeleton className="h-12" />
        </div>
      </div>
    </SkeletonScreen>
  );
}
