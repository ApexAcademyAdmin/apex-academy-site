/**
 * Site photo slots.
 *
 * Every photo area on the site reads from this one list. A slot set to `null`
 * shows a styled placeholder; to fill it, drop the image in /public/photos/
 * and set the path here, e.g.  "home-band-1": "/photos/summer-01.jpg".
 */
export const PHOTOS = {
  // Home
  "home-band-1": "/photos/home-band-1.2c5d6293.jpg",
  "home-band-2": "/photos/home-band-2.a7ad9b33.jpg",
  "home-band-3": "/photos/home-band-3.27e10430.jpg",
  "home-band-4": "/photos/home-band-4.f1e319fa.jpg",
  "home-join": "/photos/home-join.7d17996a.jpg",

  // About
  "about-hero-main": "/photos/about-hero-main.72c9954f.jpg",
  "about-hero-left": "/photos/about-hero-left.549d34e5.jpg",
  "about-hero-right": "/photos/about-hero-right.35e823ee.jpg",
  "about-development": "/photos/about-development.49456c67.jpg",
  "about-opportunity": "/photos/about-opportunity.7652af10.jpg",
  "about-success": "/photos/about-success.f655f59c.jpg",

  // Teams
  "teams-hero-main": "/photos/teams-hero-main.0e1ac953.jpg",
  "teams-hero-left": "/photos/teams-hero-left.7988084a.jpg",
  "teams-hero-right": "/photos/teams-hero-right.266c11bc.jpg",
  "team-premier": "/photos/team-premier.3c3776d5.jpg",
  "team-prospects": "/photos/team-prospects.7c005906.jpg",
  "team-14u": null,
  "team-12u": null,
  "team-10u": null,

  // Events / partners / shop
  "events-hero": "/photos/events-hero.8b808066.jpg",

} satisfies Record<string, string | null>;

export type PhotoSlotId = keyof typeof PHOTOS;
