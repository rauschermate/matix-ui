'use client';

import { useEffect, useState } from 'react';
import { GitHubStarsLink } from './github-stars-link';

const REPO = 'rauschermate/matix-ui';

function formatStars(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(count);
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
    fetch('/api/github-stars')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && typeof data?.stars === 'number') setStars(data.stars);
      })
      .catch(() => {});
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
