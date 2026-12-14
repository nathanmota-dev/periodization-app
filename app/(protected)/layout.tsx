import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AvatarUserProvider } from "@/app/components/user-avatar";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/");
  }

  return (
    <AvatarUserProvider user={{ image: user.image, initials: user.initials }}>
      {children}
    </AvatarUserProvider>
  );
}
