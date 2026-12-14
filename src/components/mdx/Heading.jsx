import { underscoreDelimiter } from "@/utils/index.js";
import { Link2 } from "lucide-react";

export const Heading = {
  // Articles start their sections at "#", but the page title is already its h1.
  H1: ({ children }) => {
    return (
      <h2
        className="text-3xl md:text-4xl text-black dark:text-white font-light tracking-tight my-12 mb-0 cursor-pointer group scroll-mt-20 relative leading-tight"
        id={underscoreDelimiter(children)}
      >
        <a 
          href={`#${underscoreDelimiter(children)}`}
          className="leading-tight block"
        >
          {children}
        </a>
        <Link2 
          href={`#${underscoreDelimiter(children)}`} 
          className="text-gray-400 dark:text-gray-500 hidden md:block opacity-0 group-hover:opacity-100 transition-all duration-300 absolute -right-7 top-1/2 -translate-y-1/2" 
          size={18}
        />
      </h2>
    );
  },
  H2: ({ children }) => (
    <h2 
      className="text-2xl md:text-3xl text-black dark:text-white font-light tracking-tight mt-12 mb-6 leading-tight scroll-mt-20 border-b border-gray-200 dark:border-gray-800 pb-3"
      id={underscoreDelimiter(children)}
    >
      <a 
        href={`#${underscoreDelimiter(children)}`}
        className="group cursor-pointer flex items-center"
      >
        {children}
        <Link2 
          className="text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition-all duration-300 ml-2" 
          size={16}
        />
      </a>
    </h2>
  ),
  H3: ({ children }) => (
    <h3 
      className="text-xl md:text-2xl text-black dark:text-white font-light tracking-tight mt-10 mb-4 leading-tight scroll-mt-20"
      id={underscoreDelimiter(children)}
    >
      <a 
        href={`#${underscoreDelimiter(children)}`}
        className="group cursor-pointer flex items-center"
      >
        {children}
        <Link2 
          className="text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition-all duration-300 ml-2" 
          size={14}
        />
      </a>
    </h3>
  ),
  H4: ({ children }) => (
    <h4 
      className="text-lg md:text-xl text-black dark:text-white font-light tracking-tight mt-10 mb-4 leading-tight scroll-mt-20"
      id={underscoreDelimiter(children)}
    >
      <a 
        href={`#${underscoreDelimiter(children)}`}
        className="group cursor-pointer flex items-center"
      >
        {children}
        <Link2 
          className="text-gray-400 dark:text-gray-500 opacity-0 group-hover:opacity-100 transition-all duration-300 ml-2" 
          size={14}
        />
      </a>
    </h4>
  ),
};
