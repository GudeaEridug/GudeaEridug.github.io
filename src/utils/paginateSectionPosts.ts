import type { CollectionEntry } from "astro:content";
import type { GetStaticPathsOptions, Page } from "astro";
import { getSectionPath, type Section } from "./sections";
import config from "@/config";

/**
 * Paginate posts for a section, guaranteeing page 1 exists even when the
 * section currently has zero posts (so `/eduba/posts` never 404s).
 */
export function paginateSectionPosts(
  posts: CollectionEntry<"posts">[],
  section: Section,
  paginate: GetStaticPathsOptions["paginate"]
) {
  if (posts.length === 0) {
    const emptyPage: Page<CollectionEntry<"posts">> = {
      data: [],
      start: 0,
      end: 0,
      total: 0,
      currentPage: 1,
      size: config.posts.perPage,
      lastPage: 1,
      url: {
        current: getSectionPath(section, "posts", config.site.lang),
        prev: undefined,
        next: undefined,
        first: undefined,
        last: undefined,
      },
    };
    return [
      {
        params: { page: undefined },
        props: { page: emptyPage },
      },
    ];
  }

  return paginate(posts, { pageSize: config.posts.perPage });
}
