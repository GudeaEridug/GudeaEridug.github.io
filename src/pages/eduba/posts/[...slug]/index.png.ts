import type { APIRoute } from "astro";
import { getCollection, type CollectionEntry } from "astro:content";
import { getPostSlug } from "@/utils/getPostPaths";
import { postFilter } from "@/utils/postFilter";
import { filterPostsBySection } from "@/utils/sections";
import { renderPostOgImage } from "@/utils/generatePostOgImage";
import config from "@/config";

export async function getStaticPaths() {
  if (!config.features.dynamicOgImage) {
    return [];
  }

  const posts = await getCollection("posts").then(p =>
    filterPostsBySection(p, "eduba").filter(
      post => postFilter(post) && !post.data.ogImage
    )
  );

  return posts.map(post => ({
    params: { slug: getPostSlug(post.id, post.filePath) },
    props: post,
  }));
}

export const GET: APIRoute = async ({ props, url }) =>
  renderPostOgImage(props as CollectionEntry<"posts">, url);
