import { getArticles } from "@/lib/posts";
import { absoluteUrl } from "@/data/site";
import { articlePath, toIsoDate } from "@/utils/index.js";

export default function sitemap() {
  const articles = getArticles().filter((article) => !article.disabled);

  return [
    { url: absoluteUrl("/") },
    // Articles come newest first, so the first one dates the index.
    { url: absoluteUrl("/blog"), lastModified: articles[0] && toIsoDate(articles[0].date) },
    ...articles.map((article) => ({
      url: absoluteUrl(articlePath(article)),
      lastModified: toIsoDate(article.date),
    })),
  ];
}
