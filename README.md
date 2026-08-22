<div align="center">
  <img src="https://storage.googleapis.com/hume-public-logos/hume/hume-banner.png">
  <h1>EVI Next.js App Router Example</h1>
</div>

![preview.png](preview.png)

## Overview

This project features a sample implementation of Hume's [Empathic Voice Interface](https://hume.docs.buildwithfern.com/docs/empathic-voice-interface-evi/overview) using Hume's React SDK. Here, we have a simple EVI that uses the Next.js App Router.

## Project deployment

Click the button below to deploy this example project with Vercel:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new/clone?repository-url=https%3A%2F%2Fgithub.com%2Fhumeai%2Fhume-evi-next-js-starter&env=HUME_API_KEY,HUME_SECRET_KEY)

Below are the steps to completing deployment:

1. Create a Git Repository for your project.
2. Provide the required environment variables. To get your API key and Client Secret key, log into the portal and visit the [API keys page](https://beta.hume.ai/settings/keys).

## Gram — the photo-sharing app at `/gram`

This repo also contains **Gram**, a self-contained Instagram-style app mounted at
[`/gram`](http://localhost:3000/gram). It shares the project's Tailwind theme and dark mode
but is otherwise independent of the EVI chat — it needs no API keys and makes no network calls.

**What it does**

| Route | |
| --- | --- |
| `/gram` | Feed of people you follow, with stories, likes, comments, saves and share links |
| `/gram/explore` | Engagement-ranked grid plus search across captions, locations and people |
| `/gram/create` | Compose a post: drop or pick a photo, add a caption and location |
| `/gram/p/[id]` | Single post with the full comment thread |
| `/gram/u/[username]` | Profile with stats, follow/unfollow, posts and saved tabs, profile editing |
| `/gram/saved` | Everything you bookmarked |

Double-click a photo to like it, and the whole thing works on mobile with a bottom tab bar.

**How data works**

There is no backend. State lives in a React reducer (`utils/gram/store.tsx`) and is persisted to
`localStorage` under the `gram:state` key, seeded on first visit with a small cast of accounts and
posts (`utils/gram/seed.ts`). Post and avatar imagery is generated deterministically as inline SVG
from a string seed (`utils/gram/imagery.ts`), so nothing is fetched and no binaries are checked in.

Uploaded photos are downscaled in the browser to a 1080px long edge and stored inline as data URLs.
That keeps a typical upload under ~300KB, but `localStorage` caps out around 5MB — the app warns you
when it runs out of room. Swapping the store for a real API is the natural next step: the reducer
actions in `utils/gram/store.tsx` map one-to-one onto the endpoints you would need.

Clearing the site's local storage resets everything back to the seed data.

## Support

If you have questions, require assistance, or wish to engage in discussions pertaining to this starter template, [please reach out to us on Discord](https://link.hume.ai/discord).
