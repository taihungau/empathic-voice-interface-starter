export type User = {
  id: string;
  username: string;
  name: string;
  bio: string;
  /** Seed used to generate the user's placeholder avatar. */
  seed: string;
  /** Optional uploaded avatar (data URL). Takes precedence over `seed`. */
  avatar?: string;
};

export type Comment = {
  id: string;
  authorId: string;
  text: string;
  createdAt: number;
  likedBy: string[];
};

export type Post = {
  id: string;
  authorId: string;
  /** Uploaded image as a data URL, or `null` to use the generated `seed` image. */
  image: string | null;
  seed: string;
  caption: string;
  location?: string;
  createdAt: number;
  likedBy: string[];
  comments: Comment[];
};

export type GramState = {
  version: number;
  currentUserId: string;
  users: User[];
  posts: Post[];
  /** followerId -> list of user ids they follow. */
  follows: Record<string, string[]>;
  /** Post ids the current user has bookmarked. */
  saved: string[];
  /** Author ids whose story the current user has viewed. */
  seenStories: string[];
};
