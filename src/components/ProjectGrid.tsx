"use client";

import { BalancedMasonryGrid, Frame } from "@masonry-grid/react";
import { useLayoutEffect, useRef } from "react";
import type { PortfolioCard } from "@/content/projects";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

function measureFrame(content: Element) {
  if (!(content instanceof HTMLElement)) return;
  const frame = content.closest(`.${styles.frame}`);
  if (!(frame instanceof HTMLElement)) return;

  // Measure the card's natural content height. The frame height is quantized
  // by the masonry grid's row spans, so measuring it feeds rounding back into
  // the next layout pass and can make similarly sized cards swap repeatedly.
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
      const content = frame.querySelector(`.${styles.item}`);
      if (!content) return;
      measureFrame(content);
      observer.observe(content);
    });
    return () => observer.disconnect();
  }, [projects]);

  return (
    <section className={styles.section} ref={sectionRef} aria-label="Projects">
      <BalancedMasonryGrid className={styles.grid} style={{ overflow: "clip" }}>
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
      </BalancedMasonryGrid>
    </section>
  );
}
