export type HomeIntro = {
  name: string;
  bio: string;
  links: readonly { label: string; href: string; external: boolean; id?: string | null }[];
};

const links = [
  {
    label: "Resume",
    href: "https://drive.google.com/file/d/1nKTq6kQ2s8M2pfSVd6D4xU0qudHct9Ta/view?usp=sharing",
    external: true,
  },
  {
    label: "Email",
    href: "mailto:ch.summer612@gmail.com?subject=Hey%2C%20let%27s%20chat!",
    external: false,
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/summer-chao-920547158",
    external: true,
  },
] as const;

export const homeIntro: HomeIntro = {
  name: "Summer Chao",
  bio: "I’m an interaction designer and prototyper exploring how technology can create more meaningful connections between people, environments, and intelligent systems. I use rapid prototyping and experimentation to turn emerging technologies and ambiguous ideas into tangible, human-centered experiences.",
  links,
};
