"use client";

import React from "react";
import { scrollToSectionWithId } from "@/utils/index.js";

export default function HomeContent() {
  return (
    <>
      {/* Hero Section */}
      <div className="relative z-10 flex flex-col h-[80vh] justify-center">
        <div>
          <h1>
            <span className="block text-gray-400 font-medium mb-4 opacity-0 animate-[fadeInUp_500ms_ease-out_forwards]">
              Hello, I'm Ayushman Gupta
            </span>{" "}
            <span className="block text-white text-4xl md:text-5xl lg:text-6xl font-bold mb-8 opacity-0 animate-[fadeInUp_500ms_ease-out_120ms_forwards]">
              Full-Stack Engineer
            </span>
          </h1>
          <p className="text-gray-300 text-xl md:text-2xl max-w-2xl mb-10 md:leading-relaxed opacity-0 animate-[fadeInUp_500ms_ease-out_240ms_forwards]">
            Crafting elegant frontends, architecting robust backends, and
            building exceptional digital experiences that solve real problems.
          </p>

          <div className="flex flex-wrap gap-6 mb-12">
            <button
              className="group relative bg-white border border-white py-3 px-8 rounded-md hover:bg-transparent transition-all duration-300 opacity-0 animate-[fadeInUp_500ms_ease-out_320ms_forwards]"
              onClick={() => scrollToSectionWithId("projects")}
            >
              <span className="flex items-center font-medium text-black group-hover:text-white transition-colors duration-300">
                <span>View My Work</span>
                <svg
                  className="w-4 h-4 ml-2 transform transition-transform duration-300 group-hover:translate-x-1"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M5 12H19M19 12L12 5M19 12L12 19"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </button>

            <a
              href="/ayushman_resume.pdf"
              target="_blank"
              rel="noopener"
              className="group relative bg-transparent border border-gray-600 py-3 px-8 rounded-md hover:border-white transition-colors duration-300 opacity-0 animate-[fadeInUp_500ms_ease-out_420ms_forwards]"
            >
              <span className="flex items-center text-white font-medium">
                <span>Resume</span>
                <svg
                  className="w-4 h-4 ml-2 transform transition-transform duration-300 group-hover:translate-y-[-1px] group-hover:translate-x-[1px]"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    d="M7 17L17 7M17 7H8M17 7V16"
                    stroke="white"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
