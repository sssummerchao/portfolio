import Link from "next/link";
import type { ReactNode } from "react";
import styles from "./CaseStudyHtml.module.css";

type Props = { title: string } & (
  | { html: string; children?: never }
  | { html?: never; children: ReactNode }
);

export function CaseStudyHtml({ title, html, children }: Props) {
  const className = `body case-study-html ${styles.content}`;
  return (
    <div className={`case-study-page ${styles.page}`}>
      <Link href="/" className={styles.home} aria-label="Back to home">
        ← Home
      </Link>
      {html === undefined ? <div className={className}>{children}</div> : (
        <div
          className={className}
          // Trusted static fragment generated from our Webflow snapshot
          dangerouslySetInnerHTML={{ __html: html }}
        />
      )}
      <span className={styles.srOnly}>{title}</span>
    </div>
  );
}
