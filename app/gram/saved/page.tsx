"use client";

import { useGram } from "@/utils/gram/store";
import { EmptyState, PostGrid } from "@/components/gram/PostGrid";
import { GridSkeleton } from "@/components/gram/Skeletons";

export default function SavedPage() {
  const { ready, savedPosts } = useGram();

  return (
    <div className="mx-auto max-w-4xl px-0 py-4 md:px-6 md:py-8">
      <h1 className="mb-4 px-3 text-lg font-semibold md:px-0">Saved</h1>
      {!ready ? (
        <GridSkeleton />
      ) : savedPosts.length === 0 ? (
        <EmptyState
          title="Nothing saved yet"
          description="Tap the bookmark on any post and it shows up here."
        />
      ) : (
        <PostGrid posts={savedPosts} />
      )}
    </div>
  );
}
