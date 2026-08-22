"use client";

import { avatarImage } from "@/utils/gram/imagery";
import type { User } from "@/utils/gram/types";
import { cn } from "@/utils";

type Ring = "none" | "unseen" | "seen";

const sizes = {
  sm: "size-8",
  md: "size-10",
  lg: "size-14",
  xl: "size-20 md:size-36",
} as const;

export function Avatar({
  user,
  size = "md",
  ring = "none",
  className,
}: {
  user: User;
  size?: keyof typeof sizes;
  ring?: Ring;
  className?: string;
}) {
  const src = user.avatar ?? avatarImage(user.seed, user.name);

  const image = (
    <img
      src={src}
      alt={user.name}
      className={cn("rounded-full object-cover bg-muted", sizes[size], className)}
      draggable={false}
    />
  );

  if (ring === "none") return image;

  return (
    <span
      className={cn(
        "inline-flex rounded-full p-[2px]",
        ring === "unseen"
          ? "bg-[linear-gradient(45deg,#f09433,#e6683c,#dc2743,#cc2366,#bc1888)]"
          : "bg-border"
      )}
    >
      <span className="rounded-full bg-background p-[2px]">{image}</span>
    </span>
  );
}
