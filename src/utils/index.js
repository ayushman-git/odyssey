import { AUTHOR_NAME, X_HANDLE, absoluteUrl } from "@/data/site";

export const openLink = (link) => {
  window.open(link, "_blank");
};

export const formatDateString = (dateString) => {
  const options = { day: "numeric", month: "short" };
  const [day, month, year] = dateString.split("-");
  const date = new Date(`${month}/${day}/${year}`);

  const formattedDay = date.toLocaleDateString("en-GB", { day: "numeric" });
  const formattedMonth = date.toLocaleDateString("en-GB", { month: "short" });

  // Add ordinal suffix to the day
  const dayWithOrdinal = addOrdinalSuffix(formattedDay);

  return `${dayWithOrdinal} ${formattedMonth}, ${year}`;
};

function addOrdinalSuffix(number) {
  if (number >= 11 && number <= 13) {
    return `${number}th`;
  }

  const lastDigit = number % 10;
  switch (lastDigit) {
    case 1:
      return `${number}st`;
    case 2:
      return `${number}nd`;
    case 3:
      return `${number}rd`;
    default:
      return `${number}th`;
  }
}

export const underscoreDelimiter = (str) => {
  return str.toLowerCase().replaceAll(" ", "_");
};

// Article dates are written DD-MM-YYYY; crawlers only read ISO 8601.
export const toIsoDate = (dateString) => dateString.split("-").reverse().join("-");

export const articlePath = ({ type, slug }) => `/blog/${convertToSlug(type)}/${slug}/`;

// Introductions are Markdown; search results and link previews show them raw.
export const plainText = (str) => str.replace(/[*`]/g, "").replace(/\s+/g, " ").trim();

// Metadata for the blog index and article pages. Next.js replaces the layout's
// openGraph and twitter objects whole, so every field is set here.
// searchTitle replaces the headline in search results only; shared links keep it.
export const generatePageMetadata = ({ title, searchTitle, description, image, imageSize, type = "website", path, date, updated }) => {
  const url = absoluteUrl(path);
  const fullTitle = `${title} | ${AUTHOR_NAME}`;

  return {
    title: searchTitle || title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title: fullTitle,
      description,
      url,
      type,
      siteName: AUTHOR_NAME,
      locale: "en_US",
      images: [{ url: image, ...imageSize, alt: title }],
      ...(type === "article" && {
        publishedTime: toIsoDate(date),
        modifiedTime: toIsoDate(updated || date),
        authors: [absoluteUrl("/")],
      }),
    },
    twitter: {
      card: "summary_large_image",
      creator: X_HANDLE,
      title: fullTitle,
      description,
      images: [image],
    },
  };
};

export const convertToSlug = (str) => {
  return str
    .toLowerCase() // Convert to lowercase
    .trim() // Trim leading/trailing whitespace
    .replace(/[\s_]+/g, "-") // Replace spaces and underscores with hyphens
    .replace(/[^\w\-]+/g, "") // Remove all non-word characters
    .replace(/\-\-+/g, "-"); // Replace multiple hyphens with a single hyphen
};

export const generateInt = (start, end) => {
  return Math.floor(Math.random() * (end - start) + start);
};

export const generateFloat = (start, end) => {
  return Math.random() * (end - start) + start;
};

export const throttle = (callback, delay) => {
  let lastCall = 0;
  return function (...args) {
    const now = new Date().getTime();
    if (now - lastCall < delay) {
      return;
    }
    lastCall = now;
    return callback(...args);
  };
};

export const scrollToSectionWithId = (id) => {
  const idOfSection = document.querySelector(`#${id}`);
  if (idOfSection) {
    idOfSection.scrollIntoView({ behavior: "smooth" });
  }
};
