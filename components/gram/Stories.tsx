"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ChevronLeft, ChevronRight, Plus, X } from "lucide-react";
import { useGram } from "@/utils/gram/store";
import { postImage } from "@/utils/gram/imagery";
import { timeAgo } from "@/utils/gram/format";
import { Avatar } from "./Avatar";
import type { Post, User } from "@/utils/gram/types";

const STORY_DURATION_MS = 5000;

type Story = { user: User; post: Post };

export function Stories() {
  const { state, currentUser, userById, postsByUser } = useGram();
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const following = state.follows[currentUser.id] ?? [];
  const stories: Story[] = following
    .map((id) => {
      const user = userById(id);
      const [latest] = user ? postsByUser(id) : [];
      return user && latest ? { user, post: latest } : null;
    })
    .filter((story): story is Story => Boolean(story))
    .sort((a, b) => b.post.createdAt - a.post.createdAt);

  if (stories.length === 0) return null;

  return (
    <>
      <div className="flex gap-4 overflow-x-auto border-b border-border px-3 py-4 md:rounded-lg md:border">
        <Link href="/gram/create" className="flex w-16 shrink-0 flex-col items-center gap-1">
          <span className="relative">
            <Avatar user={currentUser} size="lg" />
            <span className="absolute -bottom-0.5 -right-0.5 grid size-5 place-items-center rounded-full border-2 border-background bg-sky-500 text-white">
              <Plus className="size-3" />
            </span>
          </span>
          <span className="w-full truncate text-center text-xs text-muted-foreground">Your story</span>
        </Link>

        {stories.map((story, index) => (
          <button
            key={story.user.id}
            type="button"
            onClick={() => setOpenIndex(index)}
            className="flex w-16 shrink-0 flex-col items-center gap-1"
          >
            <Avatar
              user={story.user}
              size="lg"
              ring={state.seenStories.includes(story.user.id) ? "seen" : "unseen"}
            />
            <span className="w-full truncate text-center text-xs">{story.user.username}</span>
          </button>
        ))}
      </div>

      <AnimatePresence>
        {openIndex !== null ? (
          <StoryViewer
            stories={stories}
            index={openIndex}
            onIndexChange={setOpenIndex}
            onClose={() => setOpenIndex(null)}
          />
        ) : null}
      </AnimatePresence>
    </>
  );
}

function StoryViewer({
  stories,
  index,
  onIndexChange,
  onClose,
}: {
  stories: Story[];
  index: number;
  onIndexChange: (index: number) => void;
  onClose: () => void;
}) {
  const { dispatch } = useGram();
  const story = stories[index];

  const next = () => (index + 1 < stories.length ? onIndexChange(index + 1) : onClose());
  const previous = () => index > 0 && onIndexChange(index - 1);

  useEffect(() => {
    dispatch({ type: "markStorySeen", userId: story.user.id });
    const timer = window.setTimeout(next, STORY_DURATION_MS);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, story.user.id]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowRight") next();
      if (event.key === "ArrowLeft") previous();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      role="dialog"
      aria-modal="true"
      aria-label={`${story.user.username}'s story`}
      className="fixed inset-0 z-50 grid place-items-center bg-black/90 p-4"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close story"
        className="absolute right-4 top-4 rounded-full p-2 text-white/80 hover:bg-white/10 hover:text-white"
      >
        <X className="size-6" />
      </button>

      <div className="relative w-full max-w-sm">
        <div className="flex gap-1">
          {stories.map((entry, entryIndex) => (
            <span key={entry.user.id} className="h-0.5 flex-1 overflow-hidden rounded-full bg-white/30">
              {entryIndex < index ? <span className="block h-full w-full bg-white" /> : null}
              {entryIndex === index ? (
                <motion.span
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: STORY_DURATION_MS / 1000, ease: "linear" }}
                  className="block h-full bg-white"
                />
              ) : null}
            </span>
          ))}
        </div>

        <div className="mt-3 flex items-center gap-2 text-white">
          <Avatar user={story.user} size="sm" />
          <span className="text-sm font-semibold">{story.user.username}</span>
          <span className="text-xs text-white/70">{timeAgo(story.post.createdAt)}</span>
        </div>

        <img
          src={story.post.image ?? postImage(story.post.seed)}
          alt={story.post.caption || "Story"}
          className="mt-3 aspect-[9/16] w-full rounded-lg object-cover"
          draggable={false}
        />

        {story.post.caption ? (
          <p className="mt-3 text-sm text-white/90">{story.post.caption}</p>
        ) : null}

        <button
          type="button"
          onClick={previous}
          disabled={index === 0}
          aria-label="Previous story"
          className="absolute -left-12 top-1/2 hidden -translate-y-1/2 rounded-full p-2 text-white/80 hover:bg-white/10 disabled:opacity-30 sm:block"
        >
          <ChevronLeft className="size-6" />
        </button>
        <button
          type="button"
          onClick={next}
          aria-label="Next story"
          className="absolute -right-12 top-1/2 hidden -translate-y-1/2 rounded-full p-2 text-white/80 hover:bg-white/10 sm:block"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
    </motion.div>
  );
}
