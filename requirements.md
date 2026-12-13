# Sakan Market — Product Requirements

## Scope

Sakan Market is a frontend-only real-estate marketplace inspired by the FindHouses reference page. The current milestone intentionally uses local mock data and no real backend, authentication service, database, or external API.

## Home page

The home page follows the reference order and visual rhythm: pink angled hero with navigation, Why Choose Us, Featured Properties, View All, Popular Places, Popular Properties banner, Clients Testimonials, Articles & Tips, Our Partners, and a dark multi-column footer.

## Interactions

- Search and filter mock listings by purpose, city, type, and maximum price.
- Browse all mock listings from the Featured Properties and View All actions.
- Open a mock listing detail route from a property card.
- Use responsive layouts on mobile, tablet, and desktop.
- Keep navigation and content links functional within the frontend demo.

## Engineering principles

- Keep domain models and business rules independent from React and Next.js.
- Use interfaces for repository contracts and services for application operations.
- Keep mock data behind a repository so a real API can replace it later without changing UI components.
- Prefer small reusable components over one giant page component.

## Out of scope for this milestone

- Real user accounts, permissions, checkout, database persistence, server API, CMS, and production contact forms.
