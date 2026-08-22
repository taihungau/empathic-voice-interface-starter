"use client";

import Link from "next/link";
import { useGram } from "@/utils/gram/store";
import { PostCard } from "@/components/gram/PostCard";
import { Stories } from "@/components/gram/Stories";
import { Suggestions } from "@/components/gram/Suggestions";
import { FeedSkeleton } from "@/components/gram/Skeletons";
import { EmptyState } from "@/components/gram/PostGrid";

export default function FeedPage() {
  const { ready, feedPosts } = useGram();

  return (
    <div className="mx-auto flex max-w-5xl justify-center gap-16 px-0 md:px-6">
      <div className="w-full max-w-[470px] space-y-6 py-0 md:py-8">
        {!ready ? (
          <FeedSkeleton />
        ) : (
          <>
            <Stories />
            {feedPosts.length === 0 ? (
              <EmptyState
                title="Your feed is quiet"
                description="Follow someone from Explore, or post your first photo."
              />
            ) : (
              feedPosts.map((post) => <PostCard key={post.id} post={post} />)
            )}
            <p className="px-3 pb-8 text-center text-xs text-muted-foreground">
              You&apos;re all caught up.{" "}
              <Link href="/gram/explore" className="hover:underline">
                Explore more posts
              </Link>
            </p>
          </>
        )}
      </div>
      <Suggestions />
    </div>
  );
}
