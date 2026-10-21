"use client";
import React from "react";
import { motion, MotionConfig } from "framer-motion";
import { projects } from "@/data/projects";
import Image from "next/image";

const reveal = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.15 },
  transition: { duration: 0.6, ease: [0.25, 0.1, 0.25, 1] },
};

const focusRing =
  "rounded-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[color:var(--accent)]";

const ExternalLink = ({ href, project, primary, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    aria-label={`${children}: ${project} (opens in a new tab)`}
    className={`inline-flex items-center gap-1.5 text-sm font-medium underline decoration-1 underline-offset-[6px] transition-colors hover:text-[color:var(--accent)] hover:decoration-[color:var(--accent)] ${focusRing} ${
      primary ? "text-white decoration-white/50" : "text-gray-400 decoration-white/20"
    }`}
  >
    {children}
    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
      <path d="M7 17L17 7M17 7H7M17 7V17" />
    </svg>
  </a>
);

const Label = ({ children, className = "" }) => (
  <span className={`font-mono text-[11px] uppercase tracking-[0.18em] ${className}`}>{children}</span>
);

const ProjectEntry = ({ project, index }) => {
  const flipped = index % 2 === 1;
  const titleId = `project-${project.id}-title`;

  return (
    <motion.article
      {...reveal}
      aria-labelledby={titleId}
      style={{ "--accent": project.accent }}
      className="border-t border-white/15 pt-5"
    >
      <p className="flex items-baseline gap-4 text-gray-400">
        <Label className="text-[color:var(--accent)]">{project.kind}</Label>
        <Label className="ml-auto">{project.year}</Label>
      </p>

      <div className="mt-6 grid grid-cols-1 items-center gap-x-12 gap-y-8 md:grid-cols-12">
        {/* The image repeats the first link below, so it stays out of the tab order */}
        <a
          href={project.liveUrl || project.codeUrl}
          target="_blank"
          rel="noopener noreferrer"
          tabIndex={-1}
          aria-hidden="true"
          className={`group/shot relative block aspect-[16/10] overflow-hidden rounded-md bg-[#111] ring-1 ring-white/10 md:col-span-7 ${
            flipped ? "md:order-2" : ""
          }`}
        >
          <Image
            src={project.image}
            alt={project.imageAlt}
            fill
            className="object-cover transition-transform duration-700 ease-out motion-safe:group-hover/shot:scale-[1.03]"
            sizes="(max-width: 768px) 100vw, 640px"
          />
        </a>

        <div className="md:col-span-5">
          <h3 id={titleId} className="text-4xl font-semibold tracking-tight text-white md:text-5xl">
            {project.title}
          </h3>
          <p className="mt-3 text-lg text-gray-200">{project.tagline}</p>
          <p className="mt-4 leading-relaxed text-gray-400">{project.description}</p>

          <ul className="mt-5 space-y-2 text-sm text-gray-300">
            {project.highlights.map((highlight) => (
              <li key={highlight} className="flex gap-3">
                <span aria-hidden="true" className="mt-[9px] h-px w-3 shrink-0 bg-[color:var(--accent)]" />
                {highlight}
              </li>
            ))}
          </ul>

          <ul aria-label="Built with" className="mt-6 flex flex-wrap gap-x-2 gap-y-1 text-gray-400">
            {project.techStack.map((tech, i) => (
              <li key={tech}>
                <Label>
                  {tech}
                  {i < project.techStack.length - 1 && (
                    <span aria-hidden="true" className="ml-2 text-gray-600">
                      /
                    </span>
                  )}
                </Label>
              </li>
            ))}
          </ul>

          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            {project.liveUrl && (
              <ExternalLink href={project.liveUrl} project={project.title} primary>
                Visit site
              </ExternalLink>
            )}
            {project.codeUrl && (
              <ExternalLink href={project.codeUrl} project={project.title} primary={!project.liveUrl}>
                Source code
              </ExternalLink>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
};

const ProjectGallery = () => {
  return (
    <MotionConfig reducedMotion="user">
      <section aria-labelledby="projects-title" className="mx-auto max-w-6xl">
        <motion.header {...reveal} className="mb-10">
          <h2 id="projects-title" className="text-5xl font-semibold tracking-tight text-white md:text-7xl">
            Projects
          </h2>
        </motion.header>

        <div className="space-y-16 md:space-y-24">
          {projects.map((project, index) => (
            <ProjectEntry key={project.id} project={project} index={index} />
          ))}
        </div>
      </section>
    </MotionConfig>
  );
};

export default ProjectGallery;
