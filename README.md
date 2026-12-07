This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Portfolio styles

See the [portfolio style guide](STYLE_GUIDE.md) for the current palette, typography, layout, and media conventions.

## Payload pilot

With the pilot enabled, **Homepage** in Payload controls the intro, contact
links, and project cards. The homepage migration imports the 17 existing cards
and carries over the first pilot's saved Ambient Co-Presence title. To reorder
cards, drag them in the list. The masonry grid uses the saved list order at
every viewport width. The Column field retains the original placement.
Open a card and use **Card image** to upload a GIF, JPEG, PNG, or WebP, or choose
a file from **Media**. The field shows the attached image. The media migration
registers the original thumbnails from `public/images/projects` and attaches
the corresponding file to each existing card.

Connect a public Vercel Blob store to the Preview environment. Vercel supplies
`BLOB_STORE_ID` and authenticates the server through OIDC. Payload signs a
short-lived URL for each image, and the browser sends the image directly to
Blob. Use the store for portfolio images intended to be published. Each image
can be up to 25 MiB. No static read-write token is needed.

The deployed public site reads the repository content while the pilot is
limited to local development and protected previews.

Use Node 24.22.3 or later in the Node 24 line. For local testing, copy the
variables from `.env.example` into `.env.local`. Set `PAYLOAD_PILOT=true`, use
a dedicated PostgreSQL database for `DATABASE_URL`, and generate a unique
`PAYLOAD_SECRET` (for example, with `openssl rand -hex 32`).

If Vercel writes `[SENSITIVE]` for `DATABASE_URL` when pulling Preview
variables, use **Connect** in the Neon console to copy the pilot database's
connection string into `.env.local`. Keep that file outside version control.

Apply migrations to the dedicated pilot database before starting the local app or deploying an updated preview:

```sh
PAYLOAD_CONFIG_PATH=src/payload.config.ts npm exec -- payload --disable-transpile migrate
npm run dev
```

For the hosted preview database, run `npm run migrate:preview`. When prompted,
paste the connection URL for the Neon branch used by the preview and press
Return. The command hides the input and does not change `.env.local`.

Open `/admin` and select **Homepage**. Check the imported bio, links, and card
order. Save a test edit, refresh the homepage, and verify the change and the
original GIF. An existing pilot admin account works with the same database.

The case studies migration adds **Case Studies → Qlo** to the admin and
registers its original images and GIFs in Media. Edit the title, overview,
and project details there. Under **Sections**, add or reorder sections such as
Problem, Shopping assistant, and In-store mirror. Choose a **Challenges** or
**Features** layout to add and reorder the corresponding cards. Save and
refresh `/qlo` with the pilot enabled to see the edits. To replace an image,
choose an existing Media item or upload a replacement through the configured
Blob store. The public build reads Qlo's checked-in content.

The editorial migrations add the eight portfolio case studies imported from
Webflow. Edit the intro, cover, and project details at the top of each record.
Under **Sections**, use the **Editorial** layout to add or reorder sections and
content groups. Groups can contain text, images, galleries, HTTPS links, and
YouTube videos. The pilot renders the saved edits at each case study's existing
URL. The public build serves the checked-in Webflow pages.

To create a new page in the pilot, go to **Case Studies → Add Case Study**.
Enter a title, a unique URL slug, a duration, an overview, and a cover image.
Add **Editorial** sections and save. The page is available at `/<slug>` in
the pilot, and the editor's Preview button opens it. To list it on the homepage,
add a project card with `/<slug>` as its destination.

The seven imports after FeltSpace use indexed positions in the original HTML to
retain their page-specific layouts. If you change those source snapshots, run
`python3 scripts/import-editorial-case-studies.py` to regenerate their import data
and verify that existing section and item IDs still refer to the expected content.

For a Vercel preview, use a protected deployment and set these variables for
the Preview environment. Protect the deployment before enabling the pilot
because the first admin setup is available to whoever can reach it.
