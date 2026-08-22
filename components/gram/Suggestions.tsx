"use client";

import Link from "next/link";
import { useGram } from "@/utils/gram/store";
import { Avatar } from "./Avatar";

export function Suggestions() {
  const { state, currentUser, isFollowing, followerCount, dispatch } = useGram();

  const suggestions = state.users.filter((user) => user.id !== currentUser.id).slice(0, 5);

  return (
    <aside className="hidden w-72 shrink-0 pt-8 xl:block">
      <Link href={`/gram/u/${currentUser.username}`} className="flex items-center gap-3">
        <Avatar user={currentUser} size="lg" />
        <span className="leading-tight">
          <span className="block text-sm font-semibold">{currentUser.username}</span>
          <span className="block text-sm text-muted-foreground">{currentUser.name}</span>
        </span>
      </Link>

      <p className="mt-6 text-sm font-semibold text-muted-foreground">Suggested for you</p>
      <ul className="mt-3 space-y-3">
        {suggestions.map((user) => (
          <li key={user.id} className="flex items-center gap-3">
            <Link href={`/gram/u/${user.username}`}>
              <Avatar user={user} size="md" />
            </Link>
            <span className="min-w-0 flex-1 leading-tight">
              <Link
                href={`/gram/u/${user.username}`}
                className="block truncate text-sm font-semibold hover:underline"
              >
                {user.username}
              </Link>
              <span className="block truncate text-xs text-muted-foreground">
                {followerCount(user.id)} followers
              </span>
            </span>
            <button
              type="button"
              onClick={() => dispatch({ type: "toggleFollow", userId: user.id })}
              className="text-xs font-semibold text-sky-500 hover:text-sky-600"
            >
              {isFollowing(user.id) ? "Following" : "Follow"}
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-8 text-xs text-muted-foreground">
        A demo feed. Everything you post, like, or follow is stored in this browser only.
      </p>
    </aside>
  );
}
