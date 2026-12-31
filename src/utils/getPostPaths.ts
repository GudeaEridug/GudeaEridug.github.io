import { getRelativeLocaleUrl } from "astro:i18n";
import { BLOG_PATH } from "@/content.config";
import { slugifyStr } from "./slugify";
import { DEFAULT_SECTION, isSection, type Section } from "./sections";
import config from "@/config";

function getRawPathSegments(filePath: string | undefined): string[] {
  return (
    filePath
      ?.replace(BLOG_PATH, "")
      .split("/")
      .filter(path => path !== "")
      .filter(path => !path.startsWith("_"))
      .slice(0, -1) ?? []
  );
}

function getPostPathSegments(filePath: string | undefined): string[] {
  const rawSegments = getRawPathSegments(filePath);
  const withoutSection =
    rawSegments.length > 0 && isSection(rawSegments[0].toLowerCase())
      ? rawSegments.slice(1)
      : rawSegments;
  return withoutSection.map(segment => slugifyStr(segment));
}

function getIdSlug(id: string): string {
  const postId = id.split("/");
  return postId.length > 0 ? String(postId[postId.length - 1]) : id;
}

function getPostSlugPath(id: string, filePath: string | undefined): string {
  const pathSegments = getPostPathSegments(filePath);
  const slug = getIdSlug(id);
  return pathSegments.length > 0
    ? [...pathSegments, slug].join("/")
    : String(slug);
}

function inferSectionFromFilePath(filePath: string | undefined): Section {
  const rawSegments = getRawPathSegments(filePath);
  const first = rawSegments[0]?.toLowerCase();
  return first === "eduba" ? "eduba" : DEFAULT_SECTION;
}

/**
 * Returns the slug-only path for use as a route param in `getStaticPaths`.
 * Strips any leading `tech/` or `eduba/` content folder segment.
 * e.g. `/math/calculus`
 */
export function getPostSlug(id: string, filePath: string | undefined): string {
  return `/${getPostSlugPath(id, filePath)}`;
}

/**
 * Returns a fully navigable URL for use in `<a href>` and RSS links.
 * Applies section prefix (`eduba/` for eduba posts), locale routing,
 * and the configured Astro base via `getRelativeLocaleUrl`.
 * e.g. `/posts/math/calculus` or `/eduba/posts/history/ur`
 */
export function getPostUrl(
  id: string,
  filePath: string | undefined,
  locale: string | undefined = config.site.lang,
  section?: Section
): string {
  const resolvedSection = section ?? inferSectionFromFilePath(filePath);
  const prefix = resolvedSection === "eduba" ? "eduba/posts" : "posts";
  return getRelativeLocaleUrl(
    locale ?? config.site.lang,
    `${prefix}/${getPostSlugPath(id, filePath)}`
  );
}
