"use client";

import Link from "next/link";
import { Heart, MessageCircle } from "lucide-react";
import { formatCount } from "@/utils/gram/format";
import { useGram } from "@/utils/gram/store";
import type { Post } from "@/utils/gram/types";
import { PostImage } from "./PostImage";

export function PostGrid({ posts }: { posts: Post[] }) {
  const { likeCount } = useGram();

  return (
    <ul className="grid grid-cols-3 gap-0.5 md:gap-2">
      {posts.map((post) => (
        <li key={post.id} className="relative aspect-square overflow-hidden md:rounded-md">
          <Link href={`/gram/p/${post.id}`} className="group block size-full">
            <PostImage post={post} className="transition-transform duration-300 group-hover:scale-105" />
            <span className="absolute inset-0 hidden items-center justify-center gap-6 bg-black/40 text-sm font-semibold text-white opacity-0 transition-opacity group-hover:opacity-100 md:flex">
              <span className="flex items-center gap-1.5">
                <Heart className="size-5 fill-white" />
                {formatCount(likeCount(post))}
              </span>
              <span className="flex items-center gap-1.5">
                <MessageCircle className="size-5 fill-white -scale-x-100" />
                {formatCount(post.comments.length)}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="mx-auto max-w-sm px-6 py-16 text-center">
      <p className="text-lg font-semibold">{title}</p>
      <p className="mt-1 text-sm text-muted-foreground">{description}</p>
    </div>
  );
}
