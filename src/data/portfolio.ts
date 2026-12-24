import { cache } from "react";
import { fetchWithRetry } from "@/lib/fetch-with-retry";
import snapshot from "./portfolio.snapshot.json";

/**
 * Portfolio content lives in the Obsidian vault in `portfolio-content/content`.
 * A GitHub Actions workflow publishes the vault as Quartz pages plus the
 * `portfolio.json` read here, so editing content needs no deploy of this app.
 */
export const PORTFOLIO_CONTENT_URL = (
  process.env.PORTFOLIO_CONTENT_URL ||
  "https://arief-github.github.io/personal-portfolio-updated"
).replace(/\/$/, "");

/** Pages with portfolio content. The content workflow refreshes them after publishing. */
export const PORTFOLIO_TAG = "portfolio";

/**
 * How long a page may serve old content before Next.js checks for new content,
 * in case the workflow could not refresh it.
 */
const REVALIDATE_SECONDS = 600;

export interface Profile {
  name: string;
  initials: string;
  url: string;
  location: string;
  locationLink: string;
  description: string;
  summary: string;
  avatar: string;
  skills: string[];
  social: { github: string; linkedin: string };
}

export interface Work {
  company: string;
  role: string;
  location: string;
  start: string;
  end: string;
  website: string;
  logo: string;
  description: string;
}

export interface Education {
  school: string;
  degree: string;
  start: string;
  end: string;
  website: string;
  logo: string;
}

export interface Project {
  title: string;
  dates: string;
  description: string;
  technologies: string[];
  website: string;
  source: string;
  image: string;
  video: string;
  poster: string;
}

export interface Certification {
  title: string;
  dates: string;
  location: string;
  description: string;
  image: string;
  certificate: string;
}

export interface GalleryItem {
  src: string;
  /** Width/height, e.g. "3/4". */
  ratio: string;
  alt: string;
}

export interface Portfolio {
  version: number;
  profile: Profile;
  work: Work[];
  education: Education[];
  projects: Project[];
  certifications: Certification[];
  gallery: GalleryItem[];
}

/** Asset paths in the JSON are relative to the content site's `/assets` folder. */
function withRemoteAssets(portfolio: Portfolio): Portfolio {
  const asset = (path: string) =>
    path.startsWith("/") ? `${PORTFOLIO_CONTENT_URL}/assets${path}` : path;

  return {
    ...portfolio,
    profile: { ...portfolio.profile, avatar: asset(portfolio.profile.avatar) },
    work: portfolio.work.map((item) => ({ ...item, logo: asset(item.logo) })),
    education: portfolio.education.map((item) => ({
      ...item,
      logo: asset(item.logo),
    })),
    projects: portfolio.projects.map((item) => ({
      ...item,
      image: asset(item.image),
      video: asset(item.video),
      poster: asset(item.poster),
    })),
    certifications: portfolio.certifications.map((item) => ({
      ...item,
      image: asset(item.image),
    })),
    gallery: portfolio.gallery.map((item) => ({ ...item, src: asset(item.src) })),
  };
}

export const getPortfolio = cache(async (): Promise<Portfolio> => {
  const url = `${PORTFOLIO_CONTENT_URL}/static/portfolio.json`;
  const response = await fetchWithRetry(url, {
    next: { revalidate: REVALIDATE_SECONDS, tags: [PORTFOLIO_TAG] },
  });

  // The content site has not been published yet. The snapshot uses the copies
  // of the same images in this repository's `public` folder.
  if (response.status === 404) {
    console.warn(`${url} not found, using portfolio.snapshot.json`);
    return snapshot;
  }

  // Any other failure throws on purpose: Next.js then keeps serving the last
  // good page instead of replacing it with older content.
  if (!response.ok) throw new Error(`${url} responded ${response.status}`);

  const portfolio: Portfolio = await response.json();
  if (portfolio.version !== 1) {
    throw new Error(`${url} has unsupported version ${portfolio.version}`);
  }
  return withRemoteAssets(portfolio);
});
