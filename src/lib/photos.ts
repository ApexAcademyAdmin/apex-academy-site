/**
 * Site photo slots.
 *
 * Every photo area on the site reads from this one list. A slot set to `null`
 * shows a styled placeholder; to fill it, drop the image in /public/photos/
 * and set the path here, e.g.  "home-band-1": "/photos/summer-01.jpg".
 */
export const PHOTOS = {
  // Home
  "home-band-1": null,
  "home-band-2": null,
  "home-band-3": null,
  "home-band-4": null,

  // About
  "about-hero-main": null,
  "about-hero-left": null,
  "about-hero-right": null,
  "about-development": null,
  "about-opportunity": null,
  "about-success": null,

  // Teams
  "teams-hero-main": null,
  "teams-hero-left": null,
  "teams-hero-right": null,
  "team-premier": null,
  "team-prospects": null,
  "team-14u": null,
  "team-12u": null,
  "team-10u": null,

  // Schedule
  "schedule-hero": null,

  // Events / partners / shop
  "events-hero": null,
  "combine-hero": null,
  "partners-hero": null,

  // Main menu
  "menu-teams": null,
} satisfies Record<string, string | null>;

export type PhotoSlotId = keyof typeof PHOTOS;
