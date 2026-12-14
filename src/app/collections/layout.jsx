import { absoluteUrl } from "@/data/site";

// Nothing links here yet, so keep it out of search. Drop `robots` and add the
// page to sitemap.js when it is ready to be found.
export const metadata = {
  title: "Collections",
  description: "Books, films, shows, anime and places Ayushman Gupta has logged, by year.",
  alternates: { canonical: absoluteUrl("/collections") },
  robots: { index: false, follow: true },
};

export default function CollectionsLayout({ children }) {
  return (
    <div className="collections-theme">
      {children}
    </div>
  );
}
