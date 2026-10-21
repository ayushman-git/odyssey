// Import the images from the assets folder
import astronomiaImg from "@/assets/images/astronomia.jpg";
import protoImg from "@/assets/images/proto.webp";
import taskImg from "@/assets/images/task.webp";
import stashImg from "@/assets/images/stash.png";

// The project in active development, featured above the catalogue.
export const currentProject = {
  title: "Seqora",
  tagline: "Structure, made visible",
  accent: "#5eead4",
  image: "/articles/seqora/cover.jpg",
  imageAlt:
    "A dim desk with Seqora's ER diagram on a large monitor, its landing page on a laptop, and a sticky-note board beside them",
  liveUrl: "https://seqora.dev/?utm_source=portfolio&utm_medium=project_link&utm_campaign=seqora",
  releasesUrl: "https://seqora.dev/releases/?utm_source=portfolio&utm_medium=project_link&utm_campaign=seqora",
  description: [
    "Seqora is a local-first desktop workbench for PostgreSQL, MySQL, MariaDB and SQLite. There is no account and no cloud in the middle: queries travel straight from your machine to your database.",
    "It is built around care with live data. Production sessions open read-only, and table edits are staged and shown as SQL for review before anything is written.",
  ],
  facts: [
    { label: "Status", value: "Early tester builds" },
    { label: "Runs on", value: "Windows x64, macOS Apple Silicon" },
    { label: "Built with", value: "Tauri 2, Svelte 5, TypeScript, Rust" },
  ],
};

export const projects = [
  {
    id: 4,
    title: "Stash",
    tagline: "A fast, local-first CLI article manager",
    kind: "Command-line tool",
    year: "2025",
    accent: "#f0a35e",
    image: stashImg,
    imageAlt:
      "Terminal running stash add and stash ls, listing saved articles with their site, tags and saved time",
    gif: "",
    techStack: ["Rust", "Clap", "SQLite"],
    codeUrl: "https://github.com/ayushman-git/stash",
    liveUrl: "https://ayushman-git.github.io/stash-landing?utm_source=portfolio&utm_medium=project_link&utm_campaign=stash",
    description:
      "A read-later list that lives in the terminal, built for the pile of saved articles that never get read. Stash pulls a clean Markdown copy of each article into SQLite so it stays readable offline, and it starts in under 50ms.",
    highlights: [
      "Fuzzy picker and a full keyboard-driven TUI",
      "URLs are canonicalised and hashed, so a link is never saved twice",
    ],
  },
  {
    id: 1,
    title: "Astronomia",
    tagline: "Your cosmic companion for Discord adventures",
    kind: "Discord bot",
    year: "2020",
    accent: "#9aa8ff",
    image: astronomiaImg,
    imageAlt:
      "Astronomia banner: an astronaut helmet avatar beside the Discord logo, over an astronaut drifting towards a black hole",
    gif: "",
    techStack: ["Node.js", "Discord.js", "Firebase", "Puppeteer"],
    codeUrl: "https://github.com/ayushman-git/astronomia-bot",
    liveUrl: "https://ayushman-git.github.io/astronomia-site/",
    description:
      "A Discord bot for people who like looking up. Ask it about Titan and it answers with orbital data from the Solar System OpenData API; it also brings space news, astronomy wallpapers and the occasional film recommendation.",
    highlights: [
      "Where no API existed, the data was scraped with Puppeteer",
      "Event-driven on discord.js, with Firestore behind it",
    ],
  },
  {
    id: 2,
    title: "Proto",
    tagline: "Project management, minus the clutter",
    kind: "Web app",
    year: "2021",
    accent: "#e9c46a",
    image: protoImg,
    imageAlt:
      "Proto title card, personal project manager, painted over a child standing in a golden wheat field under tall clouds",
    gif: "",
    techStack: ["React", "Next.js", "Firebase", "Sass"],
    codeUrl: "https://github.com/ayushman-git/project-manager",
    liveUrl: "https://proto-lilac.vercel.app",
    description:
      "I was tracking side projects across Trello, Notion and Milanote, so I built the one tool I wanted instead. Each project gets a story-first scrum board, its everyday shortcuts and a shelf of reference links, and nothing else.",
    highlights: [
      "Stories break down into tasks that move through idle, doing and done",
      "26 stars on GitHub",
    ],
  },
  {
    id: 3,
    title: "Task",
    tagline: "Minimal task management, right from your terminal",
    kind: "Command-line tool",
    year: "2022",
    accent: "#7ee787",
    image: taskImg,
    imageAlt:
      "Illustration of a penguin working at a glowing green terminal at night while other penguins watch",
    gif: "",
    techStack: ["Deno", "TypeScript", "SQLite"],
    codeUrl: "https://github.com/ayushman-git/task",
    liveUrl: "",
    description:
      "A small to-do manager for people who would rather not leave the shell. Create, edit, list and remove tasks with single commands; everything is stored in a local SQLite file.",
    highlights: ["Written in TypeScript on Deno, with Cliffy handling the commands"],
  },
];
