"use client";
import React from "react";
import { motion, MotionConfig } from "framer-motion";
import { currentProject, projects } from "@/data/projects";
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

const CurrentProject = ({ project }) => (
  <motion.article
    {...reveal}
    aria-labelledby="current-project-title"
    style={{ "--accent": project.accent }}
    className="relative grid grid-cols-1 overflow-hidden rounded-md border border-white/15 bg-[#05080a] lg:grid-cols-12"
  >
    {/* Declination circles, borrowed from the star chart in the hero */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[repeating-radial-gradient(circle_at_88%_115%,transparent_0,transparent_71px,rgba(255,255,255,0.055)_71px,rgba(255,255,255,0.055)_72px)]"
    />

    <div className="relative p-7 sm:p-10 lg:col-span-5 lg:py-14 lg:pl-12 lg:pr-4">
      <p className="mb-8 flex items-center gap-2.5 text-[color:var(--accent)]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inset-0 rounded-full bg-[color:var(--accent)] opacity-60 motion-safe:animate-ping" />
          <span className="relative h-2 w-2 rounded-full bg-[color:var(--accent)]" />
        </span>
        <Label>Now building</Label>
      </p>

      <h3 id="current-project-title" className="text-6xl font-semibold leading-none tracking-tight text-white sm:text-7xl">
        {project.title}
      </h3>
      <p className="mt-4 text-xl text-gray-200">{project.tagline}</p>

      <div className="mt-6 max-w-md space-y-4 leading-relaxed text-gray-400">
        {project.description.map((paragraph) => (
          <p key={paragraph}>{paragraph}</p>
        ))}
      </div>

      <dl className="mt-8 max-w-md border-t border-white/10">
        {project.facts.map(({ label, value }) => (
          <div key={label} className="flex gap-4 border-b border-white/10 py-2.5">
            <dt className="w-24 shrink-0 pt-0.5">
              <Label className="text-gray-500">{label}</Label>
            </dt>
            <dd className="text-sm text-gray-200">{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
        <ExternalLink href={project.liveUrl} project={project.title} primary>
          Visit site
        </ExternalLink>
        <ExternalLink href={project.releasesUrl} project={project.title}>
          Tester releases
        </ExternalLink>
      </div>
    </div>

    <div className="relative min-h-[240px] overflow-hidden pl-7 pt-2 sm:pl-10 lg:col-span-7 lg:pl-10 lg:pt-16">
      <div className="relative h-full min-h-[240px] overflow-hidden rounded-tl-lg border-l border-t border-white/15 shadow-[0_-20px_60px_rgba(0,0,0,0.6)]">
        <Image
          src={project.image}
          alt={project.imageAlt}
          fill
          className="object-cover object-[62%_center]"
          sizes="(max-width: 1024px) 100vw, 640px"
        />
      </div>
    </div>
  </motion.article>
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
            <ExternalLink href={project.codeUrl} project={project.title} primary={!project.liveUrl}>
              Source code
            </ExternalLink>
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

        <CurrentProject project={currentProject} />

        <div className="mt-20 space-y-16 md:mt-28 md:space-y-24">
          {projects.map((project, index) => (
            <ProjectEntry key={project.id} project={project} index={index} />
          ))}
        </div>
      </section>
    </MotionConfig>
  );
};

export default ProjectGallery;
