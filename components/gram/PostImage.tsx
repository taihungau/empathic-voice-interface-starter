"use client";

import { postImage } from "@/utils/gram/imagery";
import type { Post } from "@/utils/gram/types";
import { cn } from "@/utils";

export function PostImage({ post, className }: { post: Post; className?: string }) {
  return (
    <img
      src={post.image ?? postImage(post.seed)}
      alt={post.caption || "Post"}
      className={cn("size-full object-cover bg-muted", className)}
      draggable={false}
    />
  );
}
