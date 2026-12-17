/**
 * The star count of the GitHub repo. The site's button asks this route, so
 * visitors never call GitHub themselves. Next.js keeps the answer for an hour.
 */
export const revalidate = 3600;

const REPO_API = "https://api.github.com/repos/Marhatta/butterui";

export async function GET() {
  try {
    const response = await fetch(REPO_API, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate },
    });
    if (!response.ok) return Response.json({ stars: null });

    const { stargazers_count } = (await response.json()) as {
      stargazers_count?: number;
    };
    return Response.json({ stars: stargazers_count ?? null });
  } catch {
    // GitHub is down or slow. The button then shows only the icon.
    return Response.json({ stars: null });
  }
}
