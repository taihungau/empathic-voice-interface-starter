"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Bookmark, Heart, MessageCircle, Send } from "lucide-react";
import { toast } from "sonner";
import { useGram, usePostActions } from "@/utils/gram/store";
import { formatCount, pluralize, timeAgo } from "@/utils/gram/format";
import { Avatar } from "@/components/gram/Avatar";
import { PostImage } from "@/components/gram/PostImage";
import { CommentComposer } from "@/components/gram/CommentComposer";
import { EmptyState } from "@/components/gram/PostGrid";
import { cn } from "@/utils";

export default function PostPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { ready, postById, userById, currentUser, isLiked, isSaved, likeCount, dispatch } = useGram();
  const post = postById(params.id);
  const { like, save, comment } = usePostActions(params.id);

  if (!ready) {
    return (
      <div className="mx-auto max-w-4xl animate-pulse px-4 py-8" aria-hidden>
        <div className="aspect-square w-full rounded-lg bg-muted" />
      </div>
    );
  }

  const author = post ? userById(post.authorId) : undefined;
  if (!post || !author) {
    return (
      <EmptyState
        title="Post not found"
        description="It may have been deleted, or the link points somewhere else."
      />
    );
  }

  const liked = isLiked(post);
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast.success("Link copied");
    } catch {
      toast.error("Couldn't copy the link");
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-0 py-0 md:px-6 md:py-8">
      <button
        type="button"
        onClick={() => router.back()}
        className="mx-3 mb-3 mt-3 flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground md:mx-0 md:mt-0"
      >
        <ArrowLeft className="size-4" />
        Back
      </button>

      <div className="grid overflow-hidden border-border md:grid-cols-[minmax(0,1fr)_360px] md:rounded-lg md:border">
        <div className="aspect-square w-full bg-muted">
          <PostImage post={post} />
        </div>

        <div className="flex min-h-0 flex-col border-border md:border-l">
          <header className="flex items-center gap-3 border-b border-border px-4 py-3">
            <Link href={`/gram/u/${author.username}`}>
              <Avatar user={author} size="md" />
            </Link>
            <div className="min-w-0 leading-tight">
              <Link href={`/gram/u/${author.username}`} className="text-sm font-semibold hover:underline">
                {author.username}
              </Link>
              {post.location ? (
                <p className="truncate text-xs text-muted-foreground">{post.location}</p>
              ) : null}
            </div>
          </header>

          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-4 text-sm md:max-h-[420px]">
            {post.caption ? (
              <div className="flex gap-3">
                <Avatar user={author} size="sm" />
                <p className="min-w-0 whitespace-pre-wrap break-words">
                  <Link href={`/gram/u/${author.username}`} className="font-semibold hover:underline">
                    {author.username}
                  </Link>{" "}
                  {post.caption}
                  <span className="mt-1 block text-xs text-muted-foreground">
                    {timeAgo(post.createdAt)}
                  </span>
                </p>
              </div>
            ) : null}

            {post.comments.length === 0 ? (
              <p className="text-muted-foreground">No comments yet. Start the conversation.</p>
            ) : (
              post.comments.map((entry) => {
                const commenter = userById(entry.authorId);
                if (!commenter) return null;
                const commentLiked = entry.likedBy.includes(currentUser.id);
                return (
                  <div key={entry.id} className="flex gap-3">
                    <Avatar user={commenter} size="sm" />
                    <p className="min-w-0 flex-1 break-words">
                      <Link
                        href={`/gram/u/${commenter.username}`}
                        className="font-semibold hover:underline"
                      >
                        {commenter.username}
                      </Link>{" "}
                      {entry.text}
                      <span className="mt-1 block text-xs text-muted-foreground">
                        {timeAgo(entry.createdAt)}
                        {entry.likedBy.length > 0
                          ? ` · ${entry.likedBy.length} ${pluralize(entry.likedBy.length, "like")}`
                          : ""}
                      </span>
                    </p>
                    <button
                      type="button"
                      aria-label={commentLiked ? "Unlike comment" : "Like comment"}
                      onClick={() =>
                        dispatch({ type: "toggleCommentLike", postId: post.id, commentId: entry.id })
                      }
                      className="mt-1 shrink-0"
                    >
                      <Heart className={cn("size-3.5", commentLiked && "fill-red-500 text-red-500")} />
                    </button>
                  </div>
                );
              })
            )}
          </div>

          <div className="border-t border-border px-2 py-2">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={like}
                aria-pressed={liked}
                aria-label={liked ? "Unlike" : "Like"}
                className="rounded-full p-1.5 hover:bg-accent active:scale-90"
              >
                <Heart className={cn("size-6", liked && "fill-red-500 text-red-500")} />
              </button>
              <span className="rounded-full p-1.5 text-muted-foreground">
                <MessageCircle className="size-6 -scale-x-100" />
              </span>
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

            <p className="px-2 text-sm font-semibold">
              {formatCount(likeCount(post))} {pluralize(likeCount(post), "like")}
            </p>
            <CommentComposer onSubmit={comment} className="px-2" />
          </div>
        </div>
      </div>
    </div>
  );
}
