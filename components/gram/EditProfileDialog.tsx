"use client";

import { useRef, useState, type ChangeEvent } from "react";
import { toast } from "sonner";
import { X } from "lucide-react";
import { useGram } from "@/utils/gram/store";
import { fileToScaledDataUrl } from "@/utils/gram/upload";
import { avatarImage } from "@/utils/gram/imagery";

export function EditProfileDialog({ onClose }: { onClose: () => void }) {
  const { currentUser, dispatch } = useGram();
  const fileInput = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(currentUser.name);
  const [bio, setBio] = useState(currentUser.bio);
  const [avatar, setAvatar] = useState(currentUser.avatar);

  const pickAvatar = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      setAvatar(await fileToScaledDataUrl(file, 320, 0.85));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Couldn't use that image.");
    }
  };

  const save = () => {
    dispatch({
      type: "updateProfile",
      patch: { name: name.trim() || currentUser.name, bio: bio.trim(), avatar },
    });
    toast.success("Profile updated");
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/60 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Edit profile"
        className="w-full max-w-md rounded-xl border border-border bg-background p-6 shadow-xl"
      >
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-semibold">Edit profile</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-full p-1.5 hover:bg-accent">
            <X className="size-5" />
          </button>
        </div>

        <div className="mb-5 flex items-center gap-4">
          <img
            src={avatar ?? avatarImage(currentUser.seed, name || currentUser.name)}
            alt=""
            className="size-16 rounded-full object-cover bg-muted"
          />
          <div className="flex gap-2">
            <input ref={fileInput} type="file" accept="image/*" onChange={pickAvatar} className="hidden" />
            <button
              type="button"
              onClick={() => fileInput.current?.click()}
              className="rounded-lg border border-border px-3 py-1.5 text-sm hover:bg-accent"
            >
              Change photo
            </button>
            {avatar ? (
              <button
                type="button"
                onClick={() => setAvatar(undefined)}
                className="rounded-lg px-3 py-1.5 text-sm text-muted-foreground hover:bg-accent"
              >
                Remove
              </button>
            ) : null}
          </div>
        </div>

        <label className="mb-4 block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Name</span>
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            maxLength={60}
            className="w-full rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground/40"
          />
        </label>

        <label className="mb-6 block">
          <span className="mb-1 block text-xs font-medium text-muted-foreground">Bio</span>
          <textarea
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            rows={3}
            maxLength={150}
            className="w-full resize-none rounded-lg border border-border bg-transparent px-3 py-2 text-sm outline-none focus:border-foreground/40"
          />
        </label>

        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="rounded-lg px-4 py-2 text-sm hover:bg-accent">
            Cancel
          </button>
          <button
            type="button"
            onClick={save}
            className="rounded-lg bg-sky-500 px-4 py-2 text-sm font-semibold text-white hover:bg-sky-600"
          >
            Save
          </button>
        </div>
      </div>
    </div>
  );
}
