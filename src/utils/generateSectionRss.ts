import rss from "@astrojs/rss";
import { getCollection } from "astro:content";
import { getSortedPosts } from "@/utils/getSortedPosts";
import { getPostUrl } from "@/utils/getPostPaths";
import {
  filterPostsBySection,
  SECTION_META,
  type Section,
} from "@/utils/sections";
import config from "@/config";

export async function generateSectionRss(section: Section) {
  const posts = await getCollection("posts");
  const sortedPosts = getSortedPosts(filterPostsBySection(posts, section));
  const meta = SECTION_META[section];

  return rss({
    title: meta.rssTitle,
    description: meta.rssDescription,
    site: config.site.url,
    items: sortedPosts.map(({ data, id, filePath }) => ({
      link: getPostUrl(id, filePath, config.site.lang, section),
      title: data.title,
      description: data.description,
      pubDate: new Date(data.modDatetime ?? data.pubDatetime),
    })),
  });
}
