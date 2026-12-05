import type { HomeIntro } from "@/content/home-intro";
import styles from "./Hero.module.css";

export function Hero({ name, bio, links }: HomeIntro) {
  return (
    <section className={styles.hero}>
      <div className={styles.grid}>
        <div className={styles.nameBlock}>
          <p className={styles.title}>
            {name}
            <br />
          </p>
        </div>
        <div>
          <p className={styles.bio}>
            {bio}
            <br />
          </p>
        </div>
        <div className={styles.links}>
          {links.map((link) => (
            <div key={link.id ?? link.href} className={styles.linkWrap}>
              <a
                className={styles.link}
                href={link.href}
                {...(link.external
                  ? { target: "_blank", rel: "noopener noreferrer" }
                  : {})}
              >
                <div className={styles.linkText}>{link.label}</div>
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
