import { getArticles } from "@/lib/posts";
import { absoluteUrl } from "@/data/site";
import { articlePath, toIsoDate } from "@/utils/index.js";

export default function sitemap() {
  const articles = getArticles().filter((article) => !article.disabled);
  const lastModified = ({ date, updated }) => toIsoDate(updated || date);

  return [
    { url: absoluteUrl("/") },
    // The index lists every article, so it is as fresh as the latest change.
    { url: absoluteUrl("/blog"), lastModified: articles.map(lastModified).sort().at(-1) },
    ...articles.map((article) => ({
      url: absoluteUrl(articlePath(article)),
      lastModified: lastModified(article),
    })),
  ];
}
