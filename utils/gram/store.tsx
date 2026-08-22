"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { toast } from "sonner";
import { createSeedState, SEED_LIKE_PADDING, STATE_VERSION, STORAGE_KEY } from "./seed";
import type { Comment, GramState, Post, User } from "./types";

type Action =
  | { type: "hydrate"; state: GramState }
  | { type: "toggleLike"; postId: string }
  | { type: "toggleSave"; postId: string }
  | { type: "toggleFollow"; userId: string }
  | { type: "addComment"; postId: string; text: string }
  | { type: "toggleCommentLike"; postId: string; commentId: string }
  | { type: "deleteComment"; postId: string; commentId: string }
  | { type: "addPost"; post: Post }
  | { type: "deletePost"; postId: string }
  | { type: "markStorySeen"; userId: string }
  | { type: "updateProfile"; patch: Partial<Pick<User, "name" | "bio" | "avatar">> }
  | { type: "reset" };

function toggle<T>(list: T[], value: T): T[] {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
}

function updatePost(state: GramState, postId: string, update: (post: Post) => Post): GramState {
  return {
    ...state,
    posts: state.posts.map((post) => (post.id === postId ? update(post) : post)),
  };
}

function reducer(state: GramState, action: Action): GramState {
  const me = state.currentUserId;

  switch (action.type) {
    case "hydrate":
      return action.state;

    case "toggleLike":
      return updatePost(state, action.postId, (post) => ({
        ...post,
        likedBy: toggle(post.likedBy, me),
      }));

    case "toggleSave":
      return { ...state, saved: toggle(state.saved, action.postId) };

    case "toggleFollow": {
      if (action.userId === me) return state;
      const following = state.follows[me] ?? [];
      return { ...state, follows: { ...state.follows, [me]: toggle(following, action.userId) } };
    }

    case "addComment": {
      const text = action.text.trim();
      if (!text) return state;
      const comment: Comment = {
        id: `c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`,
        authorId: me,
        text,
        createdAt: Date.now(),
        likedBy: [],
      };
      return updatePost(state, action.postId, (post) => ({
        ...post,
        comments: [...post.comments, comment],
      }));
    }

    case "toggleCommentLike":
      return updatePost(state, action.postId, (post) => ({
        ...post,
        comments: post.comments.map((comment) =>
          comment.id === action.commentId
            ? { ...comment, likedBy: toggle(comment.likedBy, me) }
            : comment
        ),
      }));

    case "deleteComment":
      return updatePost(state, action.postId, (post) => ({
        ...post,
        comments: post.comments.filter((comment) => comment.id !== action.commentId),
      }));

    case "addPost":
      return { ...state, posts: [action.post, ...state.posts] };

    case "deletePost":
      return {
        ...state,
        posts: state.posts.filter((post) => post.id !== action.postId),
        saved: state.saved.filter((id) => id !== action.postId),
      };

    case "markStorySeen":
      return state.seenStories.includes(action.userId)
        ? state
        : { ...state, seenStories: [...state.seenStories, action.userId] };

    case "updateProfile":
      return {
        ...state,
        users: state.users.map((user) => (user.id === me ? { ...user, ...action.patch } : user)),
      };

    case "reset":
      return createSeedState();
  }
}

function loadState(): GramState {
  if (typeof window === "undefined") return createSeedState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as GramState;
    if (parsed?.version !== STATE_VERSION || !Array.isArray(parsed.posts)) {
      return createSeedState();
    }
    return parsed;
  } catch {
    return createSeedState();
  }
}

type GramContextValue = {
  state: GramState;
  /** False during the first client render, before localStorage has been read. */
  ready: boolean;
  currentUser: User;
  userById: (id: string) => User | undefined;
  userByUsername: (username: string) => User | undefined;
  postById: (id: string) => Post | undefined;
  postsByUser: (userId: string) => Post[];
  feedPosts: Post[];
  savedPosts: Post[];
  likeCount: (post: Post) => number;
  isLiked: (post: Post) => boolean;
  isSaved: (postId: string) => boolean;
  isFollowing: (userId: string) => boolean;
  followerCount: (userId: string) => number;
  followingCount: (userId: string) => number;
  dispatch: (action: Action) => void;
};

const GramContext = createContext<GramContextValue | null>(null);

export function GramProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, () => createSeedState());
  const [ready, setReady] = useState(false);
  const quotaWarned = useRef(false);

  // localStorage is only available on the client, so the first paint renders
  // the seed state and we swap in persisted data immediately after mount.
  useEffect(() => {
    dispatch({ type: "hydrate", state: loadState() });
    setReady(true);
  }, []);

  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      quotaWarned.current = false;
    } catch {
      // Uploaded images are stored inline as data URLs, so a busy account can
      // outgrow the ~5MB localStorage budget. Keep the session usable and say so.
      if (!quotaWarned.current) {
        quotaWarned.current = true;
        toast.error("Out of local storage", {
          description: "Delete a post or two — new ones won't survive a refresh until then.",
        });
      }
    }
  }, [state, ready]);

  const value = useMemo<GramContextValue>(() => {
    const usersById = new Map(state.users.map((user) => [user.id, user]));
    const me = state.currentUserId;
    const following = state.follows[me] ?? [];

    const userById = (id: string) => usersById.get(id);
    const postById = (id: string) => state.posts.find((post) => post.id === id);
    const postsByUser = (userId: string) =>
      state.posts.filter((post) => post.authorId === userId).sort((a, b) => b.createdAt - a.createdAt);

    return {
      state,
      ready,
      currentUser: usersById.get(me) ?? state.users[0],
      userById,
      userByUsername: (username: string) =>
        state.users.find((user) => user.username.toLowerCase() === username.toLowerCase()),
      postById,
      postsByUser,
      feedPosts: state.posts
        .filter((post) => post.authorId === me || following.includes(post.authorId))
        .sort((a, b) => b.createdAt - a.createdAt),
      savedPosts: state.saved
        .map((id) => postById(id))
        .filter((post): post is Post => Boolean(post))
        .sort((a, b) => b.createdAt - a.createdAt),
      likeCount: (post: Post) => post.likedBy.length + (SEED_LIKE_PADDING[post.id] ?? 0),
      isLiked: (post: Post) => post.likedBy.includes(me),
      isSaved: (postId: string) => state.saved.includes(postId),
      isFollowing: (userId: string) => following.includes(userId),
      followerCount: (userId: string) =>
        Object.entries(state.follows).filter(([, list]) => list.includes(userId)).length,
      followingCount: (userId: string) => (state.follows[userId] ?? []).length,
      dispatch,
    };
  }, [state, ready]);

  return <GramContext.Provider value={value}>{children}</GramContext.Provider>;
}

export function useGram(): GramContextValue {
  const context = useContext(GramContext);
  if (!context) throw new Error("useGram must be used inside a <GramProvider>");
  return context;
}

/** Convenience hook for the common "act on a post" handlers. */
export function usePostActions(postId: string) {
  const { dispatch } = useGram();
  return {
    like: useCallback(() => dispatch({ type: "toggleLike", postId }), [dispatch, postId]),
    save: useCallback(() => dispatch({ type: "toggleSave", postId }), [dispatch, postId]),
    comment: useCallback(
      (text: string) => dispatch({ type: "addComment", postId, text }),
      [dispatch, postId]
    ),
    remove: useCallback(() => dispatch({ type: "deletePost", postId }), [dispatch, postId]),
  };
}
