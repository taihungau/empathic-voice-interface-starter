"use client";

import { forwardRef, useState, type FormEvent } from "react";
import { cn } from "@/utils";

export const CommentComposer = forwardRef<
  HTMLInputElement,
  { onSubmit: (text: string) => void; className?: string; autoFocus?: boolean }
>(function CommentComposer({ onSubmit, className, autoFocus }, ref) {
  const [text, setText] = useState("");
  const trimmed = text.trim();

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!trimmed) return;
    onSubmit(trimmed);
    setText("");
  };

  return (
    <form onSubmit={submit} className={cn("flex items-center gap-2", className)}>
      <input
        ref={ref}
        value={text}
        autoFocus={autoFocus}
        onChange={(event) => setText(event.target.value)}
        placeholder="Add a comment…"
        maxLength={2200}
        aria-label="Add a comment"
        className="flex-1 bg-transparent py-2 text-sm outline-none placeholder:text-muted-foreground"
      />
      <button
        type="submit"
        disabled={!trimmed}
        className="text-sm font-semibold text-sky-500 disabled:opacity-40 hover:text-sky-600 disabled:hover:text-sky-500"
      >
        Post
      </button>
    </form>
  );
});
