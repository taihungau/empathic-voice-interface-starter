/**
 * Deterministic, dependency-free placeholder imagery.
 *
 * Everything is generated as an inline SVG data URL from a string seed, so the
 * app renders identical pictures on the server and the client with no network
 * requests and nothing to check into `public/`.
 */

function hashSeed(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) {
    h ^= seed.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Small, fast, deterministic PRNG (mulberry32). */
function rng(seed: string): () => number {
  let a = hashSeed(seed);
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function toDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function hsl(h: number, s: number, l: number): string {
  return `hsl(${Math.round(h)} ${Math.round(s)}% ${Math.round(l)}%)`;
}

/**
 * A square, poster-like image for a post. Same seed always yields the same
 * picture, so the feed stays stable across reloads.
 */
export function postImage(seed: string, size = 1080): string {
  const rand = rng(seed);
  const hue = Math.floor(rand() * 360);
  const spread = 40 + rand() * 90;
  const from = hsl(hue, 62 + rand() * 24, 58 + rand() * 14);
  const to = hsl((hue + spread) % 360, 60 + rand() * 26, 38 + rand() * 16);
  const angle = Math.floor(rand() * 360);

  const shapes: string[] = [];
  const shapeCount = 3 + Math.floor(rand() * 4);
  for (let i = 0; i < shapeCount; i++) {
    const cx = rand() * size;
    const cy = rand() * size;
    const opacity = (0.08 + rand() * 0.22).toFixed(2);
    const tint = rand() > 0.5 ? "#fff" : "#000";
    const kind = rand();

    if (kind < 0.45) {
      const r = size * (0.1 + rand() * 0.32);
      shapes.push(`<circle cx="${cx.toFixed(0)}" cy="${cy.toFixed(0)}" r="${r.toFixed(0)}" fill="${tint}" opacity="${opacity}"/>`);
    } else if (kind < 0.75) {
      const w = size * (0.15 + rand() * 0.5);
      const h = size * (0.05 + rand() * 0.35);
      const rot = Math.floor(rand() * 180);
      shapes.push(
        `<rect x="${cx.toFixed(0)}" y="${cy.toFixed(0)}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" rx="${(h / 2).toFixed(0)}" fill="${tint}" opacity="${opacity}" transform="rotate(${rot} ${cx.toFixed(0)} ${cy.toFixed(0)})"/>`
      );
    } else {
      const r = size * (0.2 + rand() * 0.4);
      const sweep = rand() > 0.5 ? 1 : 0;
      shapes.push(
        `<path d="M ${cx.toFixed(0)} ${cy.toFixed(0)} a ${r.toFixed(0)} ${r.toFixed(0)} 0 0 ${sweep} ${(r * 1.4).toFixed(0)} ${(r * 0.9).toFixed(0)}" fill="none" stroke="${tint}" stroke-width="${(size * 0.02).toFixed(0)}" opacity="${opacity}"/>`
      );
    }
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<defs><linearGradient id="g" gradientTransform="rotate(${angle} 0.5 0.5)"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs>
<rect width="${size}" height="${size}" fill="url(#g)"/>${shapes.join("")}</svg>`;

  return toDataUrl(svg);
}

/** A round gradient avatar stamped with the user's initials. */
export function avatarImage(seed: string, name: string, size = 160): string {
  const rand = rng(`avatar:${seed}`);
  const hue = Math.floor(rand() * 360);
  const from = hsl(hue, 70, 62);
  const to = hsl((hue + 50) % 360, 68, 42);
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
<defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${from}"/><stop offset="100%" stop-color="${to}"/></linearGradient></defs>
<rect width="${size}" height="${size}" fill="url(#a)"/>
<text x="50%" y="50%" dy="0.35em" text-anchor="middle" font-family="system-ui, -apple-system, Segoe UI, sans-serif" font-size="${size * 0.4}" font-weight="600" fill="rgba(255,255,255,0.92)">${initials}</text></svg>`;

  return toDataUrl(svg);
}
