'use client';

import { useEffect, useState } from 'react';
import { GitHubStarsLink } from './github-stars-link';

const REPO = 'rauschermate/matix-ui';

function formatStars(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(count);
}

const CACHE_KEY = 'github-stars';
const CACHE_MS = 10 * 60 * 1000;

async function fetchCount(url: string, field: string): Promise<number | null> {
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const count = (await res.json())?.[field];
    return typeof count === 'number' ? count : null;
  } catch {
    return null;
  }
}

// GitHub allows 60 requests per hour for each visitor without a token, so a
// full page load reuses the count for ten minutes. The file from the last
// build is the fallback when GitHub refuses the request.
async function loadStars(): Promise<number | null> {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY) ?? 'null');
    if (cached && Date.now() - cached.at < CACHE_MS) return cached.stars;
  } catch {}

  const live = await fetchCount(`https://api.github.com/repos/${REPO}`, 'stargazers_count');
  if (live == null) return fetchCount('/api/github-stars', 'stars');
  try {
    sessionStorage.setItem(CACHE_KEY, JSON.stringify({ stars: live, at: Date.now() }));
  } catch {}
  return live;
}

// The count loads after hydration instead of during the render. Calling the
// GitHub API from a server component put an external request in the render path
// of every page, and in dev that fetch races webpack's on-demand client chunk
// build: the client reference for Button resolves to undefined and the whole
// RSC pass falls back to client rendering.
export function GitHubStars() {
  const [stars, setStars] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    loadStars().then((count) => {
      if (active && count != null) setStars(count);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <GitHubStarsLink
      href={`https://github.com/${REPO}`}
      label={stars != null ? formatStars(stars) : null}
      stars={stars}
    />
  );
}
