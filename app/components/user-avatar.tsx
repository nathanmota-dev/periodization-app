"use client";

import Image from "next/image";
import { createContext, useContext, useState, type ReactNode } from "react";

import type { UserDto } from "@/lib/auth/dtos";

import { cn } from "./ui";

type AvatarUser = Pick<UserDto, "image" | "initials">;

const AvatarUserContext = createContext<AvatarUser | null>(null);

/** Makes the signed-in user's photo available to the navigation. */
export function AvatarUserProvider({
  children,
  user,
}: {
  children: ReactNode;
  user: AvatarUser;
}) {
  return <AvatarUserContext value={user}>{children}</AvatarUserContext>;
}

/**
 * Google serves the photo at 96 px by default, which is soft on phone screens.
 * The size is part of the URL.
 */
function largePhotoUrl(url: string) {
  return url.replace(/=s\d+-c$/, "=s256-c");
}

/**
 * Google photo of the signed-in user, or the initials when there is no photo
 * or it fails to load.
 */
export function UserAvatar({ className }: { className?: string }) {
  const user = useContext(AvatarUserContext);
  const [failedImage, setFailedImage] = useState<string | null>(null);

  if (!user) {
    return null;
  }

  return (
    <span
      aria-hidden="true"
      className={cn("plate-chip relative overflow-hidden", className)}
    >
      {user.initials}
      {user.image && user.image !== failedImage ? (
        <Image
          alt=""
          className="object-cover"
          fill
          onError={() => setFailedImage(user.image)}
          referrerPolicy="no-referrer"
          src={largePhotoUrl(user.image)}
          unoptimized
        />
      ) : null}
    </span>
  );
}
