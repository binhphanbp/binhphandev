# Binh Phan — Frontend Developer Portfolio

Personal portfolio website for **Binh Phan** (`Frontend Developer`), featuring the **Swarm v2.5 Studio** collaborative multi-cursor build choreography, hands-off Auto-scroll, Web Audio ambient soundscape, interactive project carousels, blog stories, and photo gallery.

**Live site:** [https://binhphandev.vercel.app](https://binhphandev.vercel.app)

## Tech Stack

- **Framework:** Next.js 16 (App Router, Turbopack, SSG) & React 19
- **Language & Styling:** TypeScript (strict), SCSS Modules, `@once-ui-system/core`
- **Content:** MDX (`next-mdx-remote`, `gray-matter`) for case studies (`src/app/work/projects`) and articles (`src/app/blog/posts`)
- **Formatting & Linting:** Biome (`biome.json`)

## Key Features

- **Swarm v2.5 Multi-Cursor Engine (`src/components/swarm/`):** 8 collaborative Figma-style cursors on desktop (4 on mobile) with 3-stage `approach → click → 1:1 lock` physics, live `Range.getClientRects()` caret tracking, Figma Smart Alignment Guides, Web Audio procedural felt-piano soundtrack, and custom `"You"` multiplayer cursor.
- **Hands-Off Auto-Scroll & Interactive Controls:** Entrance Gate (`Enter`, `Enter without sound`, `View final design`), unified floating HUD (`Equalizer` + `Pause / Auto scroll`), and automatic pause on wheel, keyboard, touch, or Table of Contents navigation.
- **Responsive & Accessible UI:** Dark/Light mode parity, Vietnamese + English typography (`Geist` + `Inter` fallback), dynamic OpenGraph cards (`/api/og/generate`), RSS feed (`/api/rss`), `sitemap.xml`, and `robots.txt`.

## Scripts

```bash
npm install        # Install dependencies
npm run dev        # Start local development server
npm run build      # Create optimized production build
npm run start      # Start compiled production server
npm run typecheck  # Run TypeScript strict type-checking
npm run lint       # Run Biome lint, import, and format checks
npm run format     # Auto-format and fix safe Biome issues in src/
```

## Attribution

Built on top of the [Once UI Magic Portfolio](https://once-ui.com) design system foundation (CC BY-NC 4.0).
