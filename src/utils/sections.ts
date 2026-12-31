import type { CollectionEntry } from "astro:content";
import { getRelativeLocaleUrl } from "astro:i18n";
import { BLOG_PATH } from "@/content.config";
import config from "@/config";

export const SECTIONS = ["tech", "eduba"] as const;
export type Section = (typeof SECTIONS)[number];

export const DEFAULT_SECTION: Section = "tech";

export interface SectionMeta {
  id: Section;
  label: string;
  heroTitle: string;
  heroDescription: string;
  rssTitle: string;
  rssDescription: string;
}

export const SECTION_META: Record<Section, SectionMeta> = {
  tech: {
    id: "tech",
    label: "tech",
    heroTitle: "Gudea-Eridu",
    heroDescription: "Notes on technology, mathematics, and mechanics.",
    rssTitle: `${config.site.title} — tech`,
    rssDescription: "Notes on technology, mathematics, and mechanics.",
  },
  eduba: {
    id: "eduba",
    label: "eduba",
    heroTitle: "Eduba",
    heroDescription: "Notes on history, humanities, and social sciences.",
    rssTitle: `${config.site.title} — eduba`,
    rssDescription: "Notes on history, humanities, and social sciences.",
  },
};

export function isSection(value: string | undefined): value is Section {
  return value === "tech" || value === "eduba";
}

/**
 * Resolve a post's section from its frontmatter `section` field or its
 * top-level directory under `src/content/posts/` (`eduba/` → `"eduba"`,
 * everything else → `"tech"`).
 */
export function getPostSection(
  post: Pick<CollectionEntry<"posts">, "filePath"> & {
    data?: Pick<CollectionEntry<"posts">["data"], "section">;
  }
): Section {
  if (post.data?.section) {
    return post.data.section;
  }

  const relativePath = post.filePath
    ?.replace(BLOG_PATH, "")
    .replace(/^\/+/, "");
  const firstSegment = relativePath?.split("/")[0]?.toLowerCase();

  if (firstSegment === "eduba") {
    return "eduba";
  }

  return DEFAULT_SECTION;
}

export function filterPostsBySection(
  posts: CollectionEntry<"posts">[],
  section: Section
): CollectionEntry<"posts">[] {
  return posts.filter(post => getPostSection(post) === section);
}

/**
 * Build a localized URL scoped to a section.
 * - `tech` stays at root (`/`, `/posts`, `/tags`, ...)
 * - `eduba` lives under `/eduba` (`/eduba/`, `/eduba/posts`, `/eduba/tags`, ...)
 */
export function getSectionPath(
  section: Section,
  subPath = "",
  locale: string | undefined = config.site.lang
): string {
  const cleanSubPath = subPath.replace(/^\/+/, "");
  if (section === "tech") {
    return getRelativeLocaleUrl(locale ?? config.site.lang, cleanSubPath);
  }
  const edubaPath = cleanSubPath ? `eduba/${cleanSubPath}` : "eduba";
  return getRelativeLocaleUrl(locale ?? config.site.lang, edubaPath);
}

/**
 * Strip the leading `/eduba` segment from a locale-stripped path,
 * returning both the detected section and the logical path within it.
 */
export function stripSectionPrefix(currentPath: string): {
  section: Section;
  logicalPath: string;
} {
  if (currentPath === "/eduba" || currentPath === "/eduba/") {
    return { section: "eduba", logicalPath: "/" };
  }
  if (currentPath.startsWith("/eduba/")) {
    return {
      section: "eduba",
      logicalPath: currentPath.slice("/eduba".length) || "/",
    };
  }
  return { section: "tech", logicalPath: currentPath || "/" };
}

/**
 * Compute the target URL when toggling from the current path to `targetSection`.
 * Keeps the user on the corresponding top-level section view when possible
 * (home, posts list, tags list, archives, search), and falls back to the target
 * section's home page on individual posts, tag detail pages, or shared pages.
 */
export function getSectionSwitchUrl(
  targetSection: Section,
  currentPath: string,
  locale: string | undefined = config.site.lang
): string {
  const { logicalPath } = stripSectionPrefix(currentPath);
  const segments = logicalPath.split("/").filter(Boolean);
  const first = segments[0];

  if (!first) {
    return getSectionPath(targetSection, "", locale);
  }

  if (first === "posts") {
    // Only preserve the posts index (or pagination root); individual post slugs
    // do not exist in the other section.
    const isPostsList =
      segments.length === 1 ||
      (segments.length === 2 && /^\d+$/.test(segments[1]));
    return getSectionPath(targetSection, isPostsList ? "posts" : "", locale);
  }

  if (first === "tags") {
    return getSectionPath(targetSection, "tags", locale);
  }

  if (first === "archives") {
    return getSectionPath(targetSection, "archives", locale);
  }

  if (first === "search") {
    return getSectionPath(targetSection, "search", locale);
  }

  return getSectionPath(targetSection, "", locale);
}
