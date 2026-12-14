import { getArticles } from "@/lib/posts";
import BlogLayout from "@/components/BlogLayout";
import JsonLd from "@/components/JsonLd";
import { absoluteUrl, authorRef, breadcrumbSchema, websiteRef } from "@/data/site";
import { getCoverSize } from "@/lib/coverSize";
import { articlePath, generatePageMetadata, toIsoDate } from "@/utils";

export const revalidate = 3600; // Revalidate this page every hour
export const dynamic = 'force-static'; // Force static generation
export const fetchCache = 'force-cache'; // Cache all fetch requests

const TITLE = "Odyssey Blog";
const DESCRIPTION =
  "Odyssey is Ayushman Gupta's blog: devlogs, technical guides and case studies on software, space and how everyday technology works.";

export async function generateMetadata() {
  const latest = getArticles().find((article) => !article.disabled);
  const image = latest?.cover_img || "/cover.jpg";

  return generatePageMetadata({
    title: TITLE,
    description: DESCRIPTION,
    image,
    imageSize: await getCoverSize(image),
    path: "/blog/",
  });
}

export default async function BlogPage() {
  // Fetch articles with server component - only once
  const articles = getArticles();
  
  // Use pre-sorted articles from getArticles (already sorted by date)
  const activePosts = articles.filter((article) => !article.disabled);
  const featuredArticle = activePosts.length > 0 ? activePosts[0] : null;
  
  // Pre-compute article types on server for better performance
  const articleTypes = ["All", ...new Set(activePosts.map(article => article.type))];

  const blogSchema = {
    "@type": "Blog",
    "@id": `${absoluteUrl("/blog")}#blog`,
    name: "Odyssey",
    description: DESCRIPTION,
    url: absoluteUrl("/blog"),
    inLanguage: "en",
    isPartOf: websiteRef,
    author: authorRef,
    blogPost: activePosts.map((article) => ({
      "@type": "BlogPosting",
      headline: article.title,
      url: absoluteUrl(articlePath(article)),
      datePublished: toIsoDate(article.date),
      author: authorRef,
    })),
  };

  return (
    <>
      <JsonLd graph={[blogSchema, breadcrumbSchema([["Home", "/"], ["Blog", "/blog"]])]} />
      <BlogLayout
        initialArticles={activePosts}
        featuredArticle={featuredArticle}
        articleTypes={articleTypes}
      />
    </>
  );
}
