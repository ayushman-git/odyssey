// Server component: code is highlighted at build time, so Prism never ships to
// the browser. Only the copy button hydrates.
import SyntaxHighlighter from "react-syntax-highlighter/dist/esm/prism-light";
import { tomorrow } from "react-syntax-highlighter/dist/esm/styles/prism";
import js from "react-syntax-highlighter/dist/esm/languages/prism/javascript";
import ts from "react-syntax-highlighter/dist/esm/languages/prism/typescript";
import jsx from "react-syntax-highlighter/dist/esm/languages/prism/jsx";
import tsx from "react-syntax-highlighter/dist/esm/languages/prism/tsx";
import bash from "react-syntax-highlighter/dist/esm/languages/prism/bash";
import python from "react-syntax-highlighter/dist/esm/languages/prism/python";
import json from "react-syntax-highlighter/dist/esm/languages/prism/json";
import css from "react-syntax-highlighter/dist/esm/languages/prism/css";
import markdown from "react-syntax-highlighter/dist/esm/languages/prism/markdown";
import CopyCodeButton from "./CopyCodeButton";

SyntaxHighlighter.registerLanguage("javascript", js);
SyntaxHighlighter.registerLanguage("js", js);
SyntaxHighlighter.registerLanguage("typescript", ts);
SyntaxHighlighter.registerLanguage("ts", ts);
SyntaxHighlighter.registerLanguage("jsx", jsx);
SyntaxHighlighter.registerLanguage("tsx", tsx);
SyntaxHighlighter.registerLanguage("bash", bash);
SyntaxHighlighter.registerLanguage("shell", bash);
SyntaxHighlighter.registerLanguage("python", python);
SyntaxHighlighter.registerLanguage("py", python);
SyntaxHighlighter.registerLanguage("json", json);
SyntaxHighlighter.registerLanguage("css", css);
SyntaxHighlighter.registerLanguage("markdown", markdown);
SyntaxHighlighter.registerLanguage("md", markdown);

const wrapStyle = {
  whiteSpace: "pre-wrap",
  wordBreak: "break-word",
  overflowWrap: "break-word",
  minWidth: 0,
};

const PreTag = ({ children, ...props }) => (
  <pre {...props} style={{ margin: 0, padding: 0, ...wrapStyle }}>
    {children}
  </pre>
);

const CodeTag = ({ children, ...props }) => (
  <code {...props} style={wrapStyle}>
    {children}
  </code>
);

export default function CodeBlock({ code, language }) {
  return (
    <div className="w-full max-w-full overflow-hidden" style={{ minWidth: 0 }}>
      <section
        className="my-4 sm:my-6 rounded-xl sm:rounded-2xl border border-border bg-card text-card-foreground shadow-sm hover:shadow-lg transition-all duration-300 overflow-hidden w-full motion-safe:animate-[fadeInUp_300ms_ease-out_both]" style={{ minWidth: 0 }}
      >
        {/* Header with gradient background */}
        <div className="bg-gradient-to-r from-muted via-muted to-muted/80 px-2 sm:px-3 md:px-4 py-2 sm:py-3 flex items-center justify-between border-b border-border min-h-[40px] sm:min-h-[44px]" style={{ minWidth: 0 }}>
          <span className="text-xs sm:text-sm font-medium text-muted-foreground truncate flex-1 min-w-0 mr-1 sm:mr-2">
            {language || "code"}
          </span>

          <CopyCodeButton code={code} />
        </div>

        {/* Code content */}
        <div
          className="relative bg-gradient-to-br from-card via-card to-card/90 w-full overflow-x-auto p-4"
          style={{ minWidth: 0 }}
        >
          <SyntaxHighlighter
            language={language}
            style={tomorrow}
            customStyle={{
              padding: 0,
              margin: 0,
              background: "transparent",
              fontSize: "0.75rem",
              lineHeight: "1.4",
              fontFamily: "'JetBrains Mono', 'Fira Code', 'Monaco', 'Cascadia Code', 'Roboto Mono', monospace",
              color: "hsl(var(--card-foreground))",
              minWidth: 0,
              wordBreak: "break-all"
            }}
            wrapLongLines={true}
            showLineNumbers={false}
            PreTag={PreTag}
            CodeTag={CodeTag}
          >
            {code}
          </SyntaxHighlighter>
        </div>
      </section>
    </div>
  );
}
