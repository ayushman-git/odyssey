import { getArticles } from "@/lib/posts";
import { convertToSlug } from "@/utils/index.js";
import { searchArticles } from "@/utils/search";
import { NextResponse } from "next/server";

export async function GET(req, { params }) {
  const searchString = new URL(req.url).searchParams.get("str");

  if (searchString) {
    return NextResponse.json(searchArticles(searchString).map(({ item }) => item));
  }

  // Someone trimmed an article URL back to its category: show that category.
  const { "article-type": slug } = await params;
  const match = getArticles().find(({ type }) => convertToSlug(type) === slug);
  if (!match) return new NextResponse("Not found", { status: 404 });

  // Relative, so it stays on whichever host the visitor used.
  return new NextResponse(null, {
    status: 308,
    headers: { Location: `/blog/?filter=${encodeURIComponent(match.type)}` },
  });
}
