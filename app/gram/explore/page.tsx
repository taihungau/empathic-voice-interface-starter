"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { useGram } from "@/utils/gram/store";
import { EmptyState, PostGrid } from "@/components/gram/PostGrid";
import { GridSkeleton } from "@/components/gram/Skeletons";
import { Avatar } from "@/components/gram/Avatar";

export default function ExplorePage() {
  const { ready, state, currentUser, userById, likeCount } = useGram();
  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();

  const posts = useMemo(
    () =>
      state.posts
        .filter((post) => {
          if (!term) return true;
          const author = state.users.find((user) => user.id === post.authorId);
          return (
            post.caption.toLowerCase().includes(term) ||
            post.location?.toLowerCase().includes(term) ||
            author?.username.toLowerCase().includes(term) ||
            author?.name.toLowerCase().includes(term)
          );
        })
        // Explore ranks by engagement rather than recency.
        .sort((a, b) => likeCount(b) + b.comments.length - (likeCount(a) + a.comments.length)),
    [state.posts, state.users, term, likeCount]
  );

  const people = term
    ? state.users.filter(
        (user) =>
          user.id !== currentUser.id &&
          (user.username.toLowerCase().includes(term) || user.name.toLowerCase().includes(term))
      )
    : [];

  return (
    <div className="mx-auto max-w-4xl px-0 py-4 md:px-6 md:py-8">
      <label className="mx-3 mb-4 flex items-center gap-2 rounded-lg bg-muted px-3 py-2 md:mx-0">
        <Search className="size-4 text-muted-foreground" />
        <input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search posts and people"
          className="w-full bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
      </label>

      {people.length > 0 ? (
        <ul className="mb-6 space-y-3 px-3 md:px-0">
          {people.map((user) => (
            <li key={user.id}>
              <Link href={`/gram/u/${user.username}`} className="flex items-center gap-3">
                <Avatar user={user} size="md" />
                <span className="leading-tight">
                  <span className="block text-sm font-semibold">{user.username}</span>
                  <span className="block text-xs text-muted-foreground">{user.name}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}

      {!ready ? (
        <GridSkeleton />
      ) : posts.length === 0 ? (
        <EmptyState title="No results" description={`Nothing matched “${query}”.`} />
      ) : (
        <PostGrid posts={posts} />
      )}
    </div>
  );
}
