"use client";

import { BalancedMasonryGrid, Frame } from "@masonry-grid/react";
import { useLayoutEffect, useRef } from "react";
import type { PortfolioCard } from "@/content/projects";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

function measureFrame(frame: Element) {
  if (!(frame instanceof HTMLElement)) return;
  const { width, height } = frame.getBoundingClientRect();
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
      measureFrame(frame);
      observer.observe(frame);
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
