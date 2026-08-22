"use client";

import { useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { Bookmark, Grid3x3 } from "lucide-react";
import { useGram } from "@/utils/gram/store";
import { formatCount, pluralize } from "@/utils/gram/format";
import { Avatar } from "@/components/gram/Avatar";
import { EmptyState, PostGrid } from "@/components/gram/PostGrid";
import { GridSkeleton } from "@/components/gram/Skeletons";
import { EditProfileDialog } from "@/components/gram/EditProfileDialog";
import { cn } from "@/utils";

export default function ProfilePage() {
  const params = useParams<{ username: string }>();
  const {
    ready,
    currentUser,
    userByUsername,
    postsByUser,
    savedPosts,
    isFollowing,
    followerCount,
    followingCount,
    dispatch,
  } = useGram();

  const [tab, setTab] = useState<"posts" | "saved">("posts");
  const [editing, setEditing] = useState(false);

  const user = userByUsername(decodeURIComponent(params.username));

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-8">
        <GridSkeleton />
      </div>
    );
  }

  if (!user) {
    return (
      <EmptyState
        title="Profile not found"
        description="No account here by that name."
      />
    );
  }

  const isMe = user.id === currentUser.id;
  const posts = postsByUser(user.id);
  const shown = isMe && tab === "saved" ? savedPosts : posts;

  return (
    <div className="mx-auto max-w-4xl px-0 py-6 md:px-6 md:py-10">
      <header className="flex flex-col gap-6 px-4 md:flex-row md:items-center md:gap-16 md:px-0">
        <div className="flex items-center gap-6 md:block">
          <Avatar user={user} size="xl" />
        </div>

        <div className="min-w-0 flex-1 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl">{user.username}</h1>
            {isMe ? (
              <button
                type="button"
                onClick={() => setEditing(true)}
                className="rounded-lg bg-muted px-4 py-1.5 text-sm font-semibold hover:bg-accent"
              >
                Edit profile
              </button>
            ) : (
              <button
                type="button"
                onClick={() => dispatch({ type: "toggleFollow", userId: user.id })}
                className={cn(
                  "rounded-lg px-5 py-1.5 text-sm font-semibold",
                  isFollowing(user.id)
                    ? "bg-muted hover:bg-accent"
                    : "bg-sky-500 text-white hover:bg-sky-600"
                )}
              >
                {isFollowing(user.id) ? "Following" : "Follow"}
              </button>
            )}
          </div>

          <ul className="flex gap-8 text-sm">
            <li>
              <span className="font-semibold">{formatCount(posts.length)}</span>{" "}
              {pluralize(posts.length, "post")}
            </li>
            <li>
              <span className="font-semibold">{formatCount(followerCount(user.id))}</span>{" "}
              {pluralize(followerCount(user.id), "follower")}
            </li>
            <li>
              <span className="font-semibold">{formatCount(followingCount(user.id))}</span> following
            </li>
          </ul>

          <div className="text-sm">
            <p className="font-semibold">{user.name}</p>
            {user.bio ? <p className="whitespace-pre-wrap text-muted-foreground">{user.bio}</p> : null}
          </div>
        </div>
      </header>

      <div className="mt-8 border-t border-border">
        {isMe ? (
          <div className="flex justify-center gap-10">
            {(
              [
                { key: "posts", label: "Posts", icon: Grid3x3 },
                { key: "saved", label: "Saved", icon: Bookmark },
              ] as const
            ).map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                type="button"
                onClick={() => setTab(key)}
                className={cn(
                  "-mt-px flex items-center gap-2 border-t-2 px-2 py-3 text-xs font-semibold uppercase tracking-wide",
                  tab === key
                    ? "border-foreground"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                )}
              >
                <Icon className="size-4" />
                {label}
              </button>
            ))}
          </div>
        ) : (
          <div className="flex justify-center">
            <span className="-mt-px flex items-center gap-2 border-t-2 border-foreground px-2 py-3 text-xs font-semibold uppercase tracking-wide">
              <Grid3x3 className="size-4" />
              Posts
            </span>
          </div>
        )}

        <div className="mt-1">
          {shown.length === 0 ? (
            <EmptyState
              title={tab === "saved" ? "Nothing saved yet" : "No posts yet"}
              description={
                tab === "saved"
                  ? "Bookmark a post and it lands here."
                  : isMe
                    ? "Share your first photo from the Create tab."
                    : `${user.username} hasn't posted anything.`
              }
            />
          ) : (
            <PostGrid posts={shown} />
          )}
        </div>
      </div>

      {isMe ? (
        <p className="mt-10 px-4 text-center text-xs text-muted-foreground md:px-0">
          Stored locally in this browser.{" "}
          <Link href="/gram/explore" className="hover:underline">
            Find more people
          </Link>{" "}
          ·{" "}
          <button
            type="button"
            onClick={() => {
              if (window.confirm("Reset to the seeded demo data? Your posts will be deleted.")) {
                dispatch({ type: "reset" });
              }
            }}
            className="hover:underline"
          >
            Reset demo data
          </button>
        </p>
      ) : null}

      {editing ? <EditProfileDialog onClose={() => setEditing(false)} /> : null}
    </div>
  );
}
