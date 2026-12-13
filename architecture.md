# Sakan Market — Architecture & Design

## Design movement

Reference-led editorial real-estate landing page: the FindHouses HTML reference translated into a clean Arabic-first frontend with the same pink hero, angled silhouette, compact property cards, city mosaic, and dark footer.

## Core principles

1. Match the reference hierarchy before adding custom decoration.
2. Keep interaction lightweight and obvious: search, browse, and open a listing.
3. Separate domain logic from UI so mock data can become an API later.
4. Keep generous whitespace, thin borders, and restrained shadows.

## Color philosophy

The signature pink communicates energy and discovery, while ink navy grounds the page with trust. Cool gray section backgrounds make property imagery and the pink actions feel intentional rather than loud.

## Layout paradigm

A long editorial scroll made of full-bleed bands and narrow reading-width sections. The hero is a diagonal visual anchor; the middle uses a centered six-card listing grid and asymmetrical popular-place mosaic; the footer closes with a dense information band.

## Signature elements

- Pink angled hero with white nav and circular play control.
- Short pink rules above section headings.
- Compact white listing cards on a pale gray featured-properties band.

## Interaction and animation

Cards lift by 3–4px on hover, image thumbnails zoom subtly, and arrows move a few pixels. No essential information depends on animation. Search updates in place and uses mock repository data.

## Typography

Arabic UI uses Cairo for clarity and strong numerals; English reference labels use the same family with uppercase letter spacing. Headings are heavy and compact; metadata is small and muted.

## Brand essence

A friendly property discovery guide for people who want to find a good place quickly. Personality: clear, warm, dependable.

## Brand voice

Use direct, reassuring copy such as “اختار المكان اللي بتحبه” and “وحدتك الجديدة أقرب مما تتخيل”. Avoid inflated claims and keep calls to action concrete.

## Architecture

- `src/domain`: framework-independent Listing model, repository contract, and services.
- `src/data`: mock listing/article/city data, an in-memory repository, and a DummyJSON adapter selected by `NEXT_PUBLIC_API_BASE_URL`.
- `src/components`: reusable UI pieces and reference-shaped sections.
- `src/app`: route composition, metadata, and frontend pages only.

## Data source seam

The current demo points to DummyJSON through `NEXT_PUBLIC_API_BASE_URL` and maps its response into the listing model. The adapter falls back to the local mock dataset when the remote endpoint is unavailable. Replacing the URL and mapper is isolated to `src/data`, so React components do not know whether data came from the demo API or a future production backend.
