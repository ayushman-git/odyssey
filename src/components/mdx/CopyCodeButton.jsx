"use client";

import { useState } from "react";

export default function CopyCodeButton({ code }) {
  const [copied, setCopied] = useState(false);

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(code)
      .then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      })
      .catch((err) => console.error("Failed to copy code: ", err));
  };

  return (
    <button
      onClick={copyToClipboard}
      className="group relative px-3 py-2 rounded-lg text-xs font-medium bg-background/80 hover:bg-background/90 border border-border/50 hover:border-border/70 backdrop-blur-md hover:scale-[1.02] active:scale-[0.98] transition-all duration-150 flex items-center gap-2 flex-shrink-0 min-w-0 shadow-sm hover:shadow-md"
      aria-label="Copy code to clipboard"
    >
      {/* Hover background gradient */}
      <div
        className={`absolute inset-0 rounded-lg bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 group-hover:opacity-100 transition-opacity duration-150 ${
          copied ? "opacity-20" : "opacity-0"
        }`}
      />

      {copied ? (
        <div
          key="copied"
          className="flex items-center gap-2 text-emerald-500 motion-safe:animate-[fadeIn_150ms_ease-out_both]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
              clipRule="evenodd"
            />
          </svg>
          <span className="hidden sm:inline font-medium">Copied!</span>
        </div>
      ) : (
        <div
          key="copy"
          className="flex items-center gap-2 text-muted-foreground group-hover:text-foreground transition-colors duration-100 motion-safe:animate-[fadeIn_150ms_ease-out_both]"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 transition-transform group-hover:rotate-[5deg]"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path d="M8 3a1 1 0 011-1h2a1 1 0 110 2H9a1 1 0 01-1-1z" />
            <path d="M6 3a2 2 0 00-2 2v11a2 2 0 002 2h8a2 2 0 002-2V5a2 2 0 00-2-2 3 3 0 01-3 3H9a3 3 0 01-3-3z" />
          </svg>
          <span className="hidden sm:inline font-medium">Copy</span>
        </div>
      )}
    </button>
  );
}
