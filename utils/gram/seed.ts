import type { GramState, Post, User } from "./types";

export const STORAGE_KEY = "gram:state";
export const STATE_VERSION = 1;

const MINUTE = 60 * 1000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const users: User[] = [
  {
    id: "u_you",
    username: "you",
    name: "Your Name",
    bio: "This account is you. Post something.",
    seed: "you-01",
  },
  {
    id: "u_mira",
    username: "mira.builds",
    name: "Mira Okonkwo",
    bio: "Structural engineer. Bridges, mostly. Concrete apologist.",
    seed: "mira-42",
  },
  {
    id: "u_dev",
    username: "devon_",
    name: "Devon Reyes",
    bio: "Line cook by night, film photographer by weekend.",
    seed: "devon-77",
  },
  {
    id: "u_sana",
    username: "sana.exe",
    name: "Sana Iqbal",
    bio: "Shipping small things quickly. Rust, synths, long runs.",
    seed: "sana-13",
  },
  {
    id: "u_theo",
    username: "theo.pdf",
    name: "Theo Lindqvist",
    bio: "Type designer. Currently drawing a very slow serif.",
    seed: "theo-08",
  },
  {
    id: "u_juno",
    username: "junoclimbs",
    name: "Juno Park",
    bio: "V7 project, V3 skill. Chalk everywhere.",
    seed: "juno-55",
  },
];

type SeedPost = {
  id: string;
  authorId: string;
  seed: string;
  caption: string;
  location?: string;
  ageMs: number;
  likes: number;
  comments: Array<{ authorId: string; text: string; ageMs: number }>;
};

const seedPosts: SeedPost[] = [
  {
    id: "p_01",
    authorId: "u_mira",
    seed: "bridge-dawn",
    caption: "Six years of drawings and it finally carries traffic. Opening day.",
    location: "Kolding, Denmark",
    ageMs: 42 * MINUTE,
    likes: 214,
    comments: [
      { authorId: "u_sana", text: "congratulations!! that deck is gorgeous", ageMs: 30 * MINUTE },
      { authorId: "u_theo", text: "the railing detail 🤌", ageMs: 12 * MINUTE },
    ],
  },
  {
    id: "p_02",
    authorId: "u_dev",
    seed: "portra-400-roll-12",
    caption: "Roll 12, Portra 400, pushed one stop. Worth the extra grain.",
    ageMs: 3 * HOUR,
    likes: 88,
    comments: [{ authorId: "u_juno", text: "that light is unreal", ageMs: 2 * HOUR }],
  },
  {
    id: "p_03",
    authorId: "u_sana",
    seed: "synth-patch-bay",
    caption: "Patch of the week. Two oscillators and a lot of regret.",
    ageMs: 7 * HOUR,
    likes: 132,
    comments: [
      { authorId: "u_dev", text: "need the sample pack", ageMs: 5 * HOUR },
      { authorId: "u_mira", text: "is this what your standup noise was", ageMs: 4 * HOUR },
    ],
  },
  {
    id: "p_04",
    authorId: "u_theo",
    seed: "serif-lowercase-g",
    caption: "Fourteenth attempt at a double-storey g. Getting closer.",
    ageMs: 14 * HOUR,
    likes: 341,
    comments: [{ authorId: "u_sana", text: "the ear is doing a lot of work here", ageMs: 9 * HOUR }],
  },
  {
    id: "p_05",
    authorId: "u_juno",
    seed: "boulder-problem-blue",
    caption: "Fell off the last move nine times. Tenth one stuck.",
    location: "Fontainebleau",
    ageMs: DAY + 2 * HOUR,
    likes: 76,
    comments: [],
  },
  {
    id: "p_06",
    authorId: "u_mira",
    seed: "rebar-cage",
    caption: "Rebar cage before the pour. Nobody will ever see this again.",
    ageMs: 2 * DAY,
    likes: 159,
    comments: [{ authorId: "u_theo", text: "genuinely beautiful", ageMs: 2 * DAY + 30 * MINUTE }],
  },
  {
    id: "p_07",
    authorId: "u_dev",
    seed: "service-prep-0600",
    caption: "0600 prep. Forty covers tonight, zero panic. So far.",
    ageMs: 3 * DAY,
    likes: 64,
    comments: [],
  },
  {
    id: "p_08",
    authorId: "u_sana",
    seed: "long-run-sunday",
    caption: "18k before breakfast. Legs filed a complaint.",
    ageMs: 4 * DAY,
    likes: 97,
    comments: [{ authorId: "u_juno", text: "unwell behaviour", ageMs: 4 * DAY - HOUR }],
  },
  {
    id: "p_09",
    authorId: "u_juno",
    seed: "chalk-bag-still-life",
    caption: "Gear tax paid for the month.",
    ageMs: 6 * DAY,
    likes: 41,
    comments: [],
  },
];

/** Deterministically spreads seed likes across the non-author cast. */
function likersFor(post: SeedPost): string[] {
  const pool = users.filter((u) => u.id !== post.authorId && u.id !== "u_you");
  const count = Math.min(pool.length, 1 + (post.likes % pool.length));
  return pool.slice(0, count).map((u) => u.id);
}

export function createSeedState(now = Date.now()): GramState {
  const posts: Post[] = seedPosts.map((post) => ({
    id: post.id,
    authorId: post.authorId,
    image: null,
    seed: post.seed,
    caption: post.caption,
    location: post.location,
    createdAt: now - post.ageMs,
    likedBy: likersFor(post),
    comments: post.comments.map((comment, index) => ({
      id: `${post.id}_c${index}`,
      authorId: comment.authorId,
      text: comment.text,
      createdAt: now - comment.ageMs,
      likedBy: [],
    })),
  }));

  return {
    version: STATE_VERSION,
    currentUserId: "u_you",
    users,
    posts,
    follows: {
      u_you: ["u_mira", "u_dev", "u_sana", "u_theo", "u_juno"],
      u_mira: ["u_you", "u_sana", "u_theo"],
      u_dev: ["u_you", "u_juno"],
      u_sana: ["u_you", "u_mira", "u_dev", "u_theo", "u_juno"],
      u_theo: ["u_mira", "u_sana"],
      u_juno: ["u_you", "u_dev", "u_sana"],
    },
    saved: [],
    seenStories: [],
  };
}

/** Extra "likes" shown on seeded posts so counts read like a real feed. */
export const SEED_LIKE_PADDING: Record<string, number> = Object.fromEntries(
  seedPosts.map((post) => [post.id, Math.max(0, post.likes - likersFor(post).length)])
);
