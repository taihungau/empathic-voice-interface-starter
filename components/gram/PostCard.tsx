"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bookmark, Heart, MessageCircle, MoreHorizontal, Send, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useGram, usePostActions } from "@/utils/gram/store";
import { formatCount, pluralize, timeAgo } from "@/utils/gram/format";
import type { Post } from "@/utils/gram/types";
import { Avatar } from "./Avatar";
import { PostImage } from "./PostImage";
import { CommentComposer } from "./CommentComposer";
import { cn } from "@/utils";

export function PostCard({ post }: { post: Post }) {
  const { userById, currentUser, isLiked, isSaved, likeCount, dispatch } = useGram();
  const { like, save, comment, remove } = usePostActions(post.id);
  const inputRef = useRef<HTMLInputElement>(null);
  const [burst, setBurst] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [showAllComments, setShowAllComments] = useState(false);

  const author = userById(post.authorId);
  if (!author) return null;

  const liked = isLiked(post);
  const isMine = post.authorId === currentUser.id;
  const visibleComments = showAllComments ? post.comments : post.comments.slice(-2);

  const doubleTapLike = () => {
    if (!liked) like();
    setBurst(true);
    window.setTimeout(() => setBurst(false), 700);
  };

  const copyLink = async () => {
    setMenuOpen(false);
    const url = `${window.location.origin}/gram/p/${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link", { description: url });
    }
  };

  return (
    <article className="border-b border-border pb-4 md:rounded-lg md:border md:pb-0">
      <header className="flex items-center gap-3 px-3 py-3">
        <Link href={`/gram/u/${author.username}`}>
          <Avatar user={author} size="md" />
        </Link>
        <div className="min-w-0 flex-1 leading-tight">
          <Link href={`/gram/u/${author.username}`} className="text-sm font-semibold hover:underline">
            {author.username}
          </Link>
          {post.location ? (
            <p className="truncate text-xs text-muted-foreground">{post.location}</p>
          ) : null}
        </div>
        <span className="text-xs text-muted-foreground">{timeAgo(post.createdAt)}</span>
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((open) => !open)}
            aria-label="Post options"
            aria-expanded={menuOpen}
            className="rounded-full p-1.5 hover:bg-accent"
          >
            <MoreHorizontal className="size-5" />
          </button>
          {menuOpen ? (
            <>
              <button
                type="button"
                aria-hidden
                tabIndex={-1}
                className="fixed inset-0 z-10 cursor-default"
                onClick={() => setMenuOpen(false)}
              />
              <div className="absolute right-0 top-9 z-20 w-44 overflow-hidden rounded-lg border border-border bg-popover shadow-lg">
                <button
                  type="button"
                  onClick={copyLink}
                  className="block w-full px-4 py-2.5 text-left text-sm hover:bg-accent"
                >
                  Copy link
                </button>
                {isMine ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      remove();
                      toast.success("Post deleted");
                    }}
                    className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-red-500 hover:bg-accent"
                  >
                    <Trash2 className="size-4" />
                    Delete post
                  </button>
                ) : null}
              </div>
            </>
          ) : null}
        </div>
      </header>

      <div
        className="relative aspect-square w-full select-none overflow-hidden bg-muted"
        onDoubleClick={doubleTapLike}
      >
        <PostImage post={post} />
        <AnimatePresence>
          {burst ? (
            <motion.div
              initial={{ scale: 0.4, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 1.3, opacity: 0 }}
              transition={{ type: "spring", stiffness: 400, damping: 18 }}
              className="pointer-events-none absolute inset-0 grid place-items-center"
            >
              <Heart className="size-24 fill-white text-white drop-shadow-lg" />
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      <div className="flex items-center gap-1 px-3 pt-3">
        <button
          type="button"
          onClick={like}
          aria-pressed={liked}
          aria-label={liked ? "Unlike" : "Like"}
          className="rounded-full p-1.5 transition-transform hover:bg-accent active:scale-90"
        >
          <Heart className={cn("size-6", liked && "fill-red-500 text-red-500")} />
        </button>
        <button
          type="button"
          onClick={() => inputRef.current?.focus()}
          aria-label="Comment"
          className="rounded-full p-1.5 hover:bg-accent"
        >
          <MessageCircle className="size-6 -scale-x-100" />
        </button>
        <button
          type="button"
          onClick={copyLink}
          aria-label="Share"
          className="rounded-full p-1.5 hover:bg-accent"
        >
          <Send className="size-6" />
        </button>
        <button
          type="button"
          onClick={save}
          aria-pressed={isSaved(post.id)}
          aria-label={isSaved(post.id) ? "Remove from saved" : "Save"}
          className="ml-auto rounded-full p-1.5 hover:bg-accent"
        >
          <Bookmark className={cn("size-6", isSaved(post.id) && "fill-foreground")} />
        </button>
      </div>

      <div className="space-y-1 px-3 pt-1 text-sm">
        <p className="font-semibold">
          {formatCount(likeCount(post))} {pluralize(likeCount(post), "like")}
        </p>

        {post.caption ? (
          <p className="whitespace-pre-wrap break-words">
            <Link href={`/gram/u/${author.username}`} className="font-semibold hover:underline">
              {author.username}
            </Link>{" "}
            {post.caption}
          </p>
        ) : null}

        {post.comments.length > 2 && !showAllComments ? (
          <button
            type="button"
            onClick={() => setShowAllComments(true)}
            className="text-muted-foreground hover:underline"
          >
            View all {post.comments.length} comments
          </button>
        ) : null}

        <ul className="space-y-1">
          {visibleComments.map((entry) => {
            const commenter = userById(entry.authorId);
            if (!commenter) return null;
            const commentLiked = entry.likedBy.includes(currentUser.id);
            return (
              <li key={entry.id} className="group flex items-start gap-2">
                <p className="min-w-0 flex-1 break-words">
                  <Link
                    href={`/gram/u/${commenter.username}`}
                    className="font-semibold hover:underline"
                  >
                    {commenter.username}
                  </Link>{" "}
                  {entry.text}
                </p>
                <button
                  type="button"
                  aria-label={commentLiked ? "Unlike comment" : "Like comment"}
                  onClick={() =>
                    dispatch({ type: "toggleCommentLike", postId: post.id, commentId: entry.id })
                  }
                  className="mt-0.5 shrink-0"
                >
                  <Heart className={cn("size-3", commentLiked && "fill-red-500 text-red-500")} />
                </button>
                {entry.authorId === currentUser.id ? (
                  <button
                    type="button"
                    aria-label="Delete comment"
                    onClick={() =>
                      dispatch({ type: "deleteComment", postId: post.id, commentId: entry.id })
                    }
                    className="mt-0.5 shrink-0 text-muted-foreground opacity-0 transition-opacity focus:opacity-100 group-hover:opacity-100"
                  >
                    <Trash2 className="size-3" />
                  </button>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>

      <CommentComposer
        ref={inputRef}
        onSubmit={comment}
        className="mt-1 border-t border-border px-3 md:rounded-b-lg"
      />
    </article>
  );
}
