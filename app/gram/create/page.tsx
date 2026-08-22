"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { useRouter } from "next/navigation";
import { ImagePlus, Loader2, Shuffle, X } from "lucide-react";
import { toast } from "sonner";
import { useGram } from "@/utils/gram/store";
import { fileToScaledDataUrl } from "@/utils/gram/upload";
import { postImage } from "@/utils/gram/imagery";
import { Avatar } from "@/components/gram/Avatar";
import type { Post } from "@/utils/gram/types";

function randomSeed() {
  return `seed_${Math.random().toString(36).slice(2, 10)}`;
}

export default function CreatePage() {
  const router = useRouter();
  const { currentUser, dispatch } = useGram();
  const fileInput = useRef<HTMLInputElement>(null);

  const [image, setImage] = useState<string | null>(null);
  // Seeded after mount: a random value picked during render would differ
  // between the server and client passes and trip a hydration mismatch.
  const [seed, setSeed] = useState("compose-preview");
  const [caption, setCaption] = useState("");
  const [location, setLocation] = useState("");
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => setSeed(randomSeed()), []);

  const preview = image ?? postImage(seed);

  const accept = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    try {
      setImage(await fileToScaledDataUrl(file));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't use that image.");
    } finally {
      setBusy(false);
    }
  };

  const onFileChange = (event: ChangeEvent<HTMLInputElement>) => accept(event.target.files?.[0]);

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    accept(event.dataTransfer.files?.[0]);
  };

  const share = () => {
    const post: Post = {
      id: `p_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      authorId: currentUser.id,
      image,
      seed,
      caption: caption.trim(),
      location: location.trim() || undefined,
      createdAt: Date.now(),
      likedBy: [],
      comments: [],
    };
    dispatch({ type: "addPost", post });
    toast.success("Shared to your feed");
    router.push("/gram");
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-6 md:py-10">
      <h1 className="mb-6 text-lg font-semibold">New post</h1>

      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_320px]">
        <div
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={onDrop}
          className={`relative aspect-square overflow-hidden rounded-lg border-2 border-dashed transition-colors ${
            dragging ? "border-sky-500 bg-sky-500/5" : "border-border"
          }`}
        >
          <img src={preview} alt="" className="size-full object-cover" />

          {busy ? (
            <div className="absolute inset-0 grid place-items-center bg-black/40 text-white">
              <Loader2 className="size-8 animate-spin" />
            </div>
          ) : null}

          {image ? (
            <button
              type="button"
              onClick={() => setImage(null)}
              aria-label="Remove image"
              className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white hover:bg-black/80"
            >
              <X className="size-4" />
            </button>
          ) : (
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4 text-center text-sm text-white">
              Drop an image here, or pick one below. Otherwise this generated cover is used.
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Avatar user={currentUser} size="md" />
            <span className="text-sm font-semibold">{currentUser.username}</span>
          </div>

          <textarea
            value={caption}
            onChange={(event) => setCaption(event.target.value)}
            placeholder="Write a caption…"
            rows={5}
            maxLength={2200}
            className="w-full resize-none rounded-lg border border-border bg-transparent p-3 text-sm outline-none focus:border-foreground/40"
          />

          <input
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="Add location"
            maxLength={80}
            className="w-full rounded-lg border border-border bg-transparent p-3 text-sm outline-none focus:border-foreground/40"
          />

          <div className="flex gap-2">
            <input
              ref={fileInput}
              type="file"
              accept="image/*"
              onChange={onFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border py-2.5 text-sm font-medium hover:bg-accent"
            >
              <ImagePlus className="size-4" />
              Choose photo
            </button>
            <button
              type="button"
              onClick={() => {
                setImage(null);
                setSeed(randomSeed());
              }}
              aria-label="Shuffle generated cover"
              className="rounded-lg border border-border px-3 hover:bg-accent"
            >
              <Shuffle className="size-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={share}
            disabled={busy}
            className="w-full rounded-lg bg-sky-500 py-2.5 text-sm font-semibold text-white hover:bg-sky-600 disabled:opacity-50"
          >
            Share
          </button>

          <p className="text-xs text-muted-foreground">
            Photos are downscaled and kept in this browser&apos;s local storage — nothing is uploaded
            anywhere.
          </p>
        </div>
      </div>
    </div>
  );
}
