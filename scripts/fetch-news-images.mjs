#!/usr/bin/env node
/**
 * Downloads the news photos (Wikimedia Commons, free licences) into public/news-img
 * so the site serves them itself instead of hotlinking. Runs before `vite build`.
 * Never fails the build: a missing file falls back to the Commons URL in the app.
 */
import { mkdir, writeFile, access } from "node:fs/promises";
import { readFileSync } from "node:fs";

const photos = JSON.parse(readFileSync(new URL("../src/data/newsPhotos.json", import.meta.url), "utf8"));
const dir = new URL("../public/news-img/", import.meta.url);
await mkdir(dir, { recursive: true });

let ok = 0;
for (const [key, p] of Object.entries(photos)) {
  const out = new URL(`${key}.jpg`, dir);
  try {
    await access(out);
    ok++;
    continue;
  } catch {}
  try {
    const res = await fetch(p.remote, {
      headers: { "User-Agent": "AuroraBuild/1.0 (news photos; build-time download)" },
      signal: AbortSignal.timeout(20_000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(out, Buffer.from(await res.arrayBuffer()));
    ok++;
  } catch (e) {
    console.warn(`[news-img] ${key}: ${e.message} — a app usa o URL da Wikimedia.`);
  }
}
// 4K copies for the page background (3840 px thumbnail; 1920 px when the original is smaller).
let k4 = 0;
for (const [key, p] of Object.entries(photos)) {
  const out = new URL(`${key}-4k.jpg`, dir);
  try { await access(out); k4++; continue; } catch {}
  for (const url of [p.remote.replace("/1280px-", "/3840px-"), p.remote.replace("/1280px-", "/1920px-")]) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "AuroraBuild/1.0 (news photos; build-time download)" }, signal: AbortSignal.timeout(30_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      await writeFile(out, Buffer.from(await res.arrayBuffer())); k4++; break;
    } catch (e) { console.warn(`[news-img] ${key} 4k: ${e.message}`); }
  }
}
console.log(`[news-img] ${k4}/${Object.keys(photos).length} fotos 4K`);
console.log(`[news-img] ${ok}/${Object.keys(photos).length} fotos em public/news-img`);

// Company logos (Wikimedia Commons, official SVGs) → public/logos/<SYMBOL>.svg
const logos = JSON.parse(readFileSync(new URL("../src/data/logos.json", import.meta.url), "utf8"));
const ldir = new URL("../public/logos/", import.meta.url);
await mkdir(ldir, { recursive: true });
let lok = 0;
for (const [sym, url] of Object.entries(logos)) {
  if (url.startsWith("/")) { lok++; continue; } // own artwork in public/
  const out = new URL(`${sym}.svg`, ldir);
  try { await access(out); lok++; continue; } catch {}
  try {
    const res = await fetch(url, { headers: { "User-Agent": "AuroraBuild/1.0 (company logos; build-time download)" }, signal: AbortSignal.timeout(20_000) });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    await writeFile(out, Buffer.from(await res.arrayBuffer())); lok++;
  } catch (e) { console.warn(`[logos] ${sym}: ${e.message}`); }
}
console.log(`[logos] ${lok}/${Object.keys(logos).length} logos em public/logos`);
