// Who the site is about and where it lives. Every canonical, sitemap entry and
// structured-data block reads from here so they can't disagree.

// Must be the host that answers with 200, not the one that redirects.
export const SITE_URL = "https://ayushman.dev";

export const AUTHOR_NAME = "Ayushman Gupta";

export const X_HANDLE = "@ElReyAyushman";

export const SITE_TITLE = "Ayushman Gupta | Full-Stack Engineer";

export const SITE_DESCRIPTION =
  "Ayushman Gupta is a full-stack engineer based in Hyderabad, India, working with React, Next.js, React Native, Python and TypeScript. Projects, toolkit and the Odyssey blog.";

const PERSON_ID = `${SITE_URL}/#person`;
const WEBSITE_ID = `${SITE_URL}/#website`;

// Pages are served with a trailing slash; links without one cost a redirect.
export const absoluteUrl = (path = "/") => {
  if (/^https?:\/\//.test(path)) return path;
  const isFile = /\.\w+$/.test(path);
  return `${SITE_URL}${path}${path.endsWith("/") || isFile ? "" : "/"}`;
};

export const personSchema = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: AUTHOR_NAME,
  url: absoluteUrl("/"),
  image: absoluteUrl("/cover.jpg"),
  jobTitle: "Full-Stack Engineer",
  worksFor: { "@type": "Organization", name: "Skillsoft" },
  address: {
    "@type": "PostalAddress",
    addressLocality: "Hyderabad",
    addressCountry: "IN",
  },
  alumniOf: { "@type": "CollegeOrUniversity", name: "G.D. Goenka University" },
  knowsAbout: ["Web Development", "React", "React Native", "Next.js", "JavaScript", "TypeScript", "Python", "UI/UX Design"],
  // Only profiles confirmed to be the author's: the name is common.
  sameAs: [
    "https://github.com/ayushman-git",
    "https://www.linkedin.com/in/ayushman-git/",
    "https://www.behance.net/duoro",
    "https://medium.com/@duoro",
    "https://x.com/ElReyAyushman",
  ],
};

export const websiteSchema = {
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  name: AUTHOR_NAME,
  alternateName: ["Odyssey", "ayushman.dev"],
  url: absoluteUrl("/"),
  description: SITE_DESCRIPTION,
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
};

// Short form for pages that name the author; the full record is in the layout.
export const authorRef = {
  "@type": "Person",
  "@id": PERSON_ID,
  name: AUTHOR_NAME,
  url: absoluteUrl("/"),
};

export const websiteRef = { "@id": WEBSITE_ID };

// Takes [name, path] pairs, from the home page down to the current one.
export const breadcrumbSchema = (trail) => ({
  "@type": "BreadcrumbList",
  itemListElement: trail.map(([name, path], i) => ({
    "@type": "ListItem",
    position: i + 1,
    name,
    item: absoluteUrl(path),
  })),
});
