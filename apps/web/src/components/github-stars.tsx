import { GitHubStarsLink } from './github-stars-link';

const REPO = 'rauschermate/matix-ui';

async function getStarCount(): Promise<number | null> {
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      next: { revalidate: 3600 },
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data.stargazers_count ?? null;
  } catch {
    return null;
  }
}

function formatStars(count: number): string {
  if (count >= 1000) return `${(count / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  return String(count);
}

export async function GitHubStars() {
  const stars = await getStarCount();
  return (
    <GitHubStarsLink
      href={`https://github.com/${REPO}`}
      label={stars != null ? formatStars(stars) : null}
      stars={stars}
    />
  );
}
