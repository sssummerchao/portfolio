import { projectColumns, type PortfolioCard } from "@/content/projects";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

export function ProjectGrid({ projects }: { projects: readonly PortfolioCard[] }) {
  return (
    <div className={styles.wrapper}>
      <section className={styles.grid}>
        <div className={styles.columns}>
          {projectColumns.map((column) => (
            <div key={column} className={styles.column}>
              {projects
                .filter((project) => project.column === column)
                .map((project) => (
                  <ProjectCard key={project.id} project={project} />
                ))}
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
