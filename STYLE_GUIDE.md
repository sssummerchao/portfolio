# Summer Chao portfolio style guide

Use the warm cream canvas, General Sans, and compact captions to give the work the most space. Let project images and GIFs carry the color and motion. Keep the same visual hierarchy when changing layouts.

## Color

| Role | Current value | Use |
| --- | --- | --- |
| Page canvas | `#FFFBF4` · `--color-canvas` | Homepage and case study backgrounds |
| Primary text | `#48443C` · `--color-text` | Titles, links, and body text |
| Soft surface | `#F8F4EB` · `--color-panel` | Quiet panels such as the Qlo challenge cards |
| Image placeholder | `#FAF0D9` · `--color-image-placeholder` | Space reserved while a project thumbnail loads |
| Award accent | `#C78500` · `--color-award` | Award labels on project cards |

Edit the shared color variables in the portfolio global CSS. The case study overrides map the older Webflow color names to the same values. [Global styles](src/app/%28portfolio%29/globals.css) · [Card styles](src/components/ProjectCard.module.css)

For readable text, aim for **4.5:1** contrast at the portfolio’s usual sizes. Verify the actual color after opacity is applied. On the cream canvas, the current primary text measures **9.39:1**. The bio and tags at 60% opacity measure **3.20:1**, and the award label at 80% opacity measures **2.37:1**. Treat those lighter treatments as visual references and use darker text in the same color family when revising them. [WCAG contrast guidance](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html)

## Typography

The portfolio loads **General Sans Regular (400)** and **Medium (500)** locally. Use those two weights for new components. Keep the regular weight for card titles and reserve medium for short labels that need emphasis. [Font setup](src/app/%28portfolio%29/layout.tsx)

| Role | Size / line height | Weight |
| --- | --- | --- |
| Homepage name | 18 / 21.6 px | 500 |
| Bio, card title, and tag (`--type-body-size` / `--type-body-leading`) | 15 / 19.5 px | 400 |
| Homepage contact link | 15 / 18.2 px | 400 |
| Card award | 14 / 15.6 px | 400 |
| Qlo page and section title | 30 / 36 px desktop, 26 / 32 px at 991 px and below | 400 |
| Qlo feature title | 20 / 26 px | 400 |
| Qlo section label | 14 / 21 px, uppercase | 500 |

Use sentence case for titles and captions. Use the uppercase treatment for short case study section labels such as dates or roles. Let titles wrap at narrow widths and give each page a clear heading hierarchy. [Hero styles](src/components/Hero.module.css) · [Card styles](src/components/ProjectCard.module.css) · [Qlo styles](src/app/%28portfolio%29/qlo/qlo.module.css)

## Spacing and layout

| Rule | Current value |
| --- | --- |
| Homepage side gutters | 20 px · `--page-gutter` |
| Desktop project columns | Three columns with a 1 rem horizontal gap · `--grid-column-gap` |
| Desktop gap between cards in a column | 2 rem · `--grid-card-gap` |
| Thumbnail to card title | 10 px · `--media-caption-gap` |
| Card and media corner radius | 4 px · `--radius-media` |
| Homepage at 991 px and below | Stacked intro and one project column, with a 799 px content cap |
| Homepage at 1920 px and above | 1840 px content cap |
| Qlo content container | 860 px maximum width with 24 px side padding, reduced to 20 px at 479 px and below |

Keep similar elements aligned. Start new spacing choices from an existing value with the same purpose. Use the 20 px page gutter, 10 px media-to-caption gap, and 4 px radius as defaults for matching portfolio components. Keep the breakpoint rules with the layout that owns them. [Grid styles](src/components/ProjectGrid.module.css) · [Hero styles](src/components/Hero.module.css) · [Qlo styles](src/app/%28portfolio%29/qlo/qlo.module.css)

The balanced masonry grid uses the CMS card list as the starting order and measures the whole card, including its caption. On desktop, the layout can rearrange cards within a row. Keyboard focus follows the saved list order, so check that it still reads clearly with the rendered layout. The single-column view follows the list directly. [Balanced Masonry Grid behavior](https://masonry-grid.js.org/guides/how-it-works/#balancedmasonrygrid)

## Cards and media

- Keep the thumbnail first, followed by a short project title, an optional tag, and an optional award. Use one link for the full card.
- Use **4:3** as the starting thumbnail frame. The grid also supports **1:1**, **3:2**, **16:15**, and **16:9**. The existing `auto` option uses a 4:3 frame. The 16:15 frames switch to 4:3 when the grid stacks.
- Keep the original GIF files. Use the card’s aspect ratio to control the frame and check the crop on desktop and mobile. The existing cards use `object-fit: cover`, so key details near the edges may need a different frame.
- Enter alt text in Payload when an image communicates something beyond the adjacent card title. For a decorative thumbnail that repeats the link’s meaning, leave alt text empty.
- Make keyboard focus visible anywhere a card or link is interactive. Keep the existing subtle image hover and use reduced-motion handling for new transitions. The current reduced-motion rule skips the thumbnail fade, while GIF playback comes from the image file itself. [Keyboard focus guidance](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html)

[Card implementation](src/components/ProjectCard.tsx) · [Card styles](src/components/ProjectCard.module.css) · [Homepage fields in Payload](src/payload/homepage.ts)

## Where to make changes

| Change | Place to make it |
| --- | --- |
| Bio, project title, link, image, crop ratio, or card order | **Homepage** in Payload |
| Shared colors, typography, spacing, and corner radius | [Portfolio global CSS](src/app/%28portfolio%29/globals.css) |
| Card, hero, or grid presentation | The component’s CSS Module. [Card](src/components/ProjectCard.module.css) · [Hero](src/components/Hero.module.css) · [Grid](src/components/ProjectGrid.module.css) |
| Qlo presentation | [Qlo CSS Module](src/app/%28portfolio%29/qlo/qlo.module.css) |
| Visual alignment of migrated Webflow case studies | [Case study overrides](src/styles/case-study-overrides.css) |

Use **CSS Modules** with shared CSS variables for the existing portfolio. When the same visual value serves the same role in multiple components, promote it to a descriptive CSS variable and keep component-specific rules in the module. Tailwind is optional. If you adopt it later, map utilities to this palette, type scale, and spacing so both systems use the same values.

## Before shipping a visual change

Compare the protected preview at phone, laptop, and wide desktop sizes. Check a long project title, a portrait or square GIF in its frame, and an uploaded thumbnail. Tab through the contact links and cards, verify the visible focus order, and check reduced-motion settings. Save changes to content in Payload and keep presentation changes in Git.
