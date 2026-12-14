import React from 'react';
import CodeBlock from './CodeBlock';

// Helper function to style list items
const styleListItems = (children) => {
  return React.Children.map(children, child => {
    if (child.type === 'li') {
      return React.cloneElement(child, {
        className: "my-2 font-light text-lg text-gray-700 dark:text-gray-300 pl-1",
        style: { lineHeight: "32px" }
      });
    } else if (child.props && child.props.children) {
      // Handle nested elements by recursively styling their children
      return React.cloneElement(child, {
        children: styleListItems(child.props.children)
      });
    }
    return child;
  });
};

export const Typography = {
  Em: ({ children }) => <em className="italic font-light">{children}</em>,

  P: ({ children }) => (
    <p
      className="my-6 font-light text-lg text-gray-700 dark:text-gray-300"
      style={{
        lineHeight: "32px",
      }}
    >
      {children}
    </p>
  ),

  Code: ({ children, className }) => {
    const isCodeBlock = className?.includes('language-');
    const language = className?.replace('language-', '') || '';
    
    if (isCodeBlock) {
      const code = String(children).trim();
      return <CodeBlock code={code} language={language} />;
    }

    return (
      <code className="px-2 py-1 mx-1 rounded [overflow-wrap:anywhere] bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 font-mono text-sm border border-gray-200 dark:border-gray-700">
        {children}
      </code>
    );
  },

  Ol: ({ children }) => (
    <ol className="list-decimal list-outside mx-6 my-6 text-gray-700 dark:text-gray-300 space-y-2 pl-4">
      {styleListItems(children)}
    </ol>
  ),

  Ul: ({ children }) => (
    <ul className="list-disc list-outside mx-6 my-6 text-gray-700 dark:text-gray-300 space-y-2 pl-4">
      {styleListItems(children)}
    </ul>
  ),

  Li: ({ children }) => (
    <li
      className="my-2 font-light text-lg text-gray-700 dark:text-gray-300 pl-1"
      style={{
        lineHeight: "32px",
      }}
    >
      {children}
    </li>
  ),

  // External links open in a new tab and carry a small arrow so they read as leaving the page
  A: ({ href = "", children, ...props }) => {
    const isExternal = /^https?:\/\//.test(href);

    return (
      <a
        href={href}
        {...props}
        {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
        className="font-normal text-black dark:text-white underline decoration-gray-400 dark:decoration-gray-500 decoration-1 underline-offset-4 hover:decoration-black dark:hover:decoration-white hover:decoration-2 transition-colors"
      >
        {children}
        {isExternal && (
          <>
            <svg
              width="11"
              height="11"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              aria-hidden="true"
              className="inline-block ml-0.5 -mt-0.5 align-middle opacity-70"
            >
              <path d="M7 17L17 7M17 7H7M17 7V17" />
            </svg>
            <span className="sr-only"> (opens in a new tab)</span>
          </>
        )}
      </a>
    );
  },

  B: ({ children }) => <b className="font-medium text-black dark:text-white">{children}</b>,
  Strong: ({ children }) => <strong className="font-medium text-black dark:text-white">{children}</strong>,
};
