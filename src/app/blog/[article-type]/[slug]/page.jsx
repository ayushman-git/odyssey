import Image from "next/image";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { getArticle, getArticles } from "@/lib/posts";
import { getCoverSize } from "@/lib/coverSize";
import { cormorant } from "@/lib/fonts/cormorant";
import { BLUR_DATA_URLS } from "@/data/constants";
import JsonLd from "@/components/JsonLd";
import { AUTHOR_NAME, absoluteUrl, authorRef, breadcrumbSchema, websiteRef } from "@/data/site";
import CustomMDX from "@/components/mdx/mdx-remote";
import {
  articlePath,
  convertToSlug,
  formatDateString,
  generatePageMetadata,
  plainText,
  toIsoDate,
} from "@/utils/index.js";
import { extractHeadingsFromMDX } from "@/utils/extractHeadings";
import { formatReadingTime } from "@/utils/readingTime";
import { Meow_Script } from "next/font/google";
import {
  TableOfContents,
  SocialShare,
  ReadProgressBar,
} from "./ArticleClientComponents";

const meowScript = Meow_Script({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
});

// The type segment must be slugged the same way the links are, or the
// prerendered pages are never hit and every visit renders on demand.
export async function generateStaticParams() {
  const articles = getArticles();
  return articles
    .filter((a) => !a.disabled)
    .map((a) => ({ 'article-type': convertToSlug(a.type), slug: a.slug }));
}

// Introductions open the story; search results need to say what the page covers.
const articleDescription = ({ seo_description, introduction }) =>
  seo_description || (introduction ? plainText(introduction) : undefined);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return { title: "Page not found" };
  const { title, seo_title, cover_img, date, updated } = article;

  return generatePageMetadata({
    title,
    searchTitle: seo_title,
    description: articleDescription(article) || `Read ${title} by ${AUTHOR_NAME} on Odyssey.`,
    image: cover_img,
    imageSize: await getCoverSize(cover_img),
    type: "article",
    path: articlePath(article),
    date,
    updated,
  });
}

export default async function Page({ params }) {
  const { slug, 'article-type': articleType } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();
  // The slug alone finds the article, so any other category in the URL would
  // serve a duplicate page.
  if (articleType !== convertToSlug(article.type)) permanentRedirect(articlePath(article));
  const {
    title,
    cover_img,
    cover_caption,
    type,
    fileContent,
    date,
    updated,
    showAside,
    introduction,
    readingTime,
  } = article;
  const formattedDate = formatDateString(date);
  const coverSize = await getCoverSize(cover_img);
  const shareUrl = absoluteUrl(articlePath(article));

  const headings = showAside ? extractHeadingsFromMDX(fileContent) : [];
  const usesStreamingDemos =
    fileContent.includes("<AdaptiveBitrateDemo") ||
    fileContent.includes("<PerTitleEncodingDemo") ||
    fileContent.includes("<NetflixEncodingVersions") ||
    fileContent.includes("<NetflixOpenConnectFlow") ||
    fileContent.includes("<Totoro");

  const usesAGCDemos =
    fileContent.includes("<AGCMemoryMap") ||
    fileContent.includes("<Alarm1202Simulator") ||
    fileContent.includes("<DSKYPanel") ||
    fileContent.includes("<AGCClockComparison");

  const articleSchema = {
    "@type": "BlogPosting",
    "@id": `${shareUrl}#article`,
    headline: title,
    description: articleDescription(article),
    image: absoluteUrl(cover_img),
    url: shareUrl,
    mainEntityOfPage: shareUrl,
    datePublished: toIsoDate(date),
    dateModified: toIsoDate(updated || date),
    inLanguage: "en",
    articleSection: type,
    isPartOf: websiteRef,
    author: authorRef,
    publisher: authorRef,
  };

  return (
    <>
      <ReadProgressBar />
      <JsonLd
        graph={[articleSchema, breadcrumbSchema([["Home", "/"], ["Blog", "/blog"], [title, articlePath(article)]])]}
      />

      <div className="w-full bg-white dark:bg-black">
        {/* Title block in the reading column, set like the index card */}
        <header className="max-w-3xl mx-auto px-6 sm:px-8 pt-8 sm:pt-20">
          <nav
            className="flex items-center gap-2 text-[11px] font-mono tracking-widest uppercase text-gray-500 dark:text-white/50"
            aria-label="Breadcrumb"
          >
            <Link href="/blog" className="hover:text-black dark:hover:text-white/90 transition-colors">
              Odyssey
            </Link>
            <span className="opacity-40">/</span>
            <Link
              href={`/blog?filter=${encodeURIComponent(type)}`}
              className="hover:text-black dark:hover:text-white/90 transition-colors capitalize"
            >
              {type}
            </Link>
          </nav>

          <h1
            className={`${cormorant.className} text-black dark:text-white text-[clamp(2.5rem,6vw,4.25rem)] font-light tracking-tight leading-[1.04] text-balance mt-7 mb-7`}
          >
            {title}
          </h1>

          {/* Author + metadata row */}
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <div className="flex items-center gap-2.5">
              <div className="w-5 h-px bg-gray-300 dark:bg-white/30" />
              <Link
                href="/"
                rel="author"
                className={`${meowScript.className} text-[1.15rem] text-gray-800 dark:text-white/80 hover:text-black dark:hover:text-white transition-colors leading-none`}
              >
                {AUTHOR_NAME}
              </Link>
            </div>
            <div className="w-px h-3.5 bg-gray-200 dark:bg-white/20 hidden sm:block" />
            <time dateTime={toIsoDate(date)} className="text-[11px] font-mono text-gray-500 dark:text-white/50 tracking-wide">
              {formattedDate}
            </time>
            {updated && (
              <>
                <div className="w-px h-3.5 bg-gray-200 dark:bg-white/20 hidden sm:block" />
                <span className="text-[11px] font-mono text-gray-500 dark:text-white/50 tracking-wide">
                  Updated <time dateTime={toIsoDate(updated)}>{formatDateString(updated)}</time>
                </span>
              </>
            )}
            {readingTime && (
              <>
                <div className="w-px h-3.5 bg-gray-200 dark:bg-white/20 hidden sm:block" />
                <span className="text-[11px] font-mono text-gray-500 dark:text-white/50 tracking-wide">
                  {formatReadingTime(readingTime)}
                </span>
              </>
            )}
          </div>
        </header>

        {/* Cover plate: uncropped at its own ratio. Same breakout width as in-article
            figures, which narrows on desktop to clear the fixed table of contents. */}
        <figure className="w-[min(1120px,calc(100vw-2rem))] lg:w-[max(44rem,min(1120px,calc(100vw-640px)))] mx-auto mt-12 sm:mt-14">
          <Image
            src={cover_img}
            width={coverSize.width}
            height={coverSize.height}
            quality={85}
            priority
            fetchPriority="high"
            placeholder="blur"
            blurDataURL={BLUR_DATA_URLS.COVER_IMG}
            alt={`Cover image for article: ${title}`}
            sizes="(max-width: 1152px) 100vw, 1120px"
            className="w-full h-auto border border-gray-100 dark:border-gray-800/60"
          />
          {cover_caption && (
            <figcaption className="text-gray-700 text-sm text-center dark:text-gray-400 my-4">
              {cover_caption}
            </figcaption>
          )}
        </figure>

        {/* Article body */}
        <div>
          <div className="max-w-3xl mx-auto px-6 sm:px-8">

            {/* Share bar */}
            <div className="flex items-center justify-end py-5 border-b border-gray-100 dark:border-gray-800/60 mb-12">
              <SocialShare url={shareUrl} title={title} description={introduction} />
            </div>

            {/* Table of Contents */}
            {showAside && headings.length > 0 && (
              <TableOfContents headings={headings} readingTime={readingTime} />
            )}

            {/* Main article */}
            <article className="w-full pb-20">
              <section
                id="article-content"
                className="prose prose-lg dark:prose-invert max-w-none
                prose-headings:font-light prose-headings:tracking-tight
                prose-h1:text-4xl prose-h1:mb-8 prose-h1:mt-12
                prose-h2:text-3xl prose-h2:mb-6 prose-h2:mt-10
                prose-h3:text-2xl prose-h3:mb-4 prose-h3:mt-8
                prose-p:leading-relaxed prose-p:text-gray-700 dark:prose-p:text-gray-300
                prose-p:mb-6 prose-p:font-light prose-p:text-lg
                prose-a:text-black dark:prose-a:text-white prose-a:no-underline
                prose-a:border-b prose-a:border-gray-300 dark:prose-a:border-gray-600
                hover:prose-a:border-black dark:hover:prose-a:border-white
                prose-blockquote:border-l-2 prose-blockquote:border-gray-300 dark:prose-blockquote:border-gray-600
                prose-blockquote:pl-6 prose-blockquote:italic prose-blockquote:font-light
                prose-img:rounded-lg prose-img:shadow-lg prose-img:my-8
                prose-code:bg-gray-100 dark:prose-code:bg-gray-800 prose-code:px-2 prose-code:py-1 prose-code:rounded
                prose-pre:bg-gray-100 dark:prose-pre:bg-gray-900 prose-pre:border prose-pre:border-gray-200 dark:prose-pre:border-gray-700"
              >
                <CustomMDX
                  source={fileContent}
                  showAside={showAside}
                  usesStreamingDemos={usesStreamingDemos}
                  usesAGCDemos={usesAGCDemos}
                />
              </section>

              {/* Article footer */}
              <footer className="mt-16 pt-8 border-t border-gray-100 dark:border-gray-800/60">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-5">
                  <Link
                    href="/blog"
                    className="group inline-flex items-center gap-2.5 text-[11px] font-mono tracking-widest text-gray-500 dark:text-gray-400 hover:text-black dark:hover:text-white transition-colors uppercase"
                  >
                    <svg
                      className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
                    </svg>
                    Back to Odyssey
                  </Link>

                  <div className="flex items-center gap-3 text-[11px] font-mono text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                    <span className="capitalize">{type}</span>
                    <span className="opacity-30">·</span>
                    <span>{formattedDate}</span>
                  </div>
                </div>
              </footer>
            </article>
          </div>
        </div>
      </div>
    </>
  );
}
