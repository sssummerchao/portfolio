"use client";

import { Frame, RegularMasonryGrid } from "@masonry-grid/react";
import { useLayoutEffect, useRef } from "react";
import type { PortfolioCard } from "@/content/projects";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

function measureFrame(content: Element) {
  if (!(content instanceof HTMLElement)) return;
  const frame = content.closest(`.${styles.frame}`);
  if (!(frame instanceof HTMLElement)) return;

  // Measure the card link's natural height, including any wrapped caption.
  // Masonry uses this measurement to position cards and size the grid.
  const { width, height } = content.getBoundingClientRect();
  if (!width || !height) return;

  // The masonry library reads an inline aspect ratio for each complete card.
  const ratio = (height / width).toFixed(6);
  if (frame.style.getPropertyValue("--height") !== ratio) {
    frame.style.setProperty("--height", ratio);
  }
}

export function ProjectGrid({ projects }: { projects: readonly PortfolioCard[] }) {
  const sectionRef = useRef<HTMLElement>(null);

  useLayoutEffect(() => {
    if (!sectionRef.current || typeof ResizeObserver === "undefined") return;
    const frames = sectionRef.current.querySelectorAll(`.${styles.frame}`);
    const observer = new ResizeObserver((entries) => {
      entries.forEach(({ target }) => measureFrame(target));
    });

    frames.forEach((frame) => {
      const card = frame.firstElementChild;
      if (!card) return;
      measureFrame(card);
      observer.observe(card);
    });
    return () => observer.disconnect();
  }, [projects]);

  return (
    <section className={styles.section} ref={sectionRef} aria-label="Projects">
      <RegularMasonryGrid className={styles.grid} style={{ overflow: "clip" }}>
        {projects.map((project) => (
          <Frame
            key={project.id}
            width={1}
            height={1}
            className={styles.frame}
            style={{ aspectRatio: "auto" }}
          >
            <ProjectCard project={project} />
          </Frame>
        ))}
      </RegularMasonryGrid>
    </section>
  );
}
