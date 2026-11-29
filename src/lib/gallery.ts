// Photo gallery. Images live in /public/gallery (full = 2000px, thumb = 900px).
// To add a season: add its year to GALLERY_YEARS, then add photos with that `year`.
export type GalleryCategory = "plate" | "mound" | "field" | "team";
export type GalleryPhoto = { src: string; thumb: string; w: number; h: number; alt: string; cat: GalleryCategory; year: number; event?: string };

/** Year tabs, newest first. A year with no photos shows a "coming soon" state. */
export const GALLERY_YEARS = [2027, 2026];
/** Tab that opens by default. */
export const GALLERY_DEFAULT_YEAR = 2026;

/** Section order and labels on the gallery page. */
export const GALLERY_SECTIONS: { id: GalleryCategory; label: string }[] = [
  { id: "plate", label: "At The Plate" },
  { id: "mound", label: "On The Mound" },
  { id: "field", label: "In The Field" },
  { id: "team", label: "The Team" },
];

export const GALLERY: GalleryPhoto[] = [
  {
    "src": "/gallery/full/apex-summer-01.f03753ad.jpg",
    "thumb": "/gallery/thumb/apex-summer-01.be687a33.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter driving through a swing",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-02.0af92879.jpg",
    "thumb": "/gallery/thumb/apex-summer-02.1a0c72ca.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter finishing a swing",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-03.92300c4e.jpg",
    "thumb": "/gallery/thumb/apex-summer-03.0ba0bdf4.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex hitter making contact",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-04.54aa502c.jpg",
    "thumb": "/gallery/thumb/apex-summer-04.e57a66c6.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter number 33 swinging",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-05.21484489.jpg",
    "thumb": "/gallery/thumb/apex-summer-05.f49106f6.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter loading his swing",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-06.79966897.jpg",
    "thumb": "/gallery/thumb/apex-summer-06.58028797.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter swinging",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-07.aa403f54.jpg",
    "thumb": "/gallery/thumb/apex-summer-07.1cc4456e.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter in the box",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-08.febb5785.jpg",
    "thumb": "/gallery/thumb/apex-summer-08.bc339097.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter at the plate",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-09.7eb2d1ad.jpg",
    "thumb": "/gallery/thumb/apex-summer-09.0d64e847.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter with a pink bat",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-10.51135d0d.jpg",
    "thumb": "/gallery/thumb/apex-summer-10.760dd855.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter in his stance",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-11.38b016a3.jpg",
    "thumb": "/gallery/thumb/apex-summer-11.154a87f0.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter loading",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-12.b485c054.jpg",
    "thumb": "/gallery/thumb/apex-summer-12.047fce90.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter striding into the pitch",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-13.e21fb65f.jpg",
    "thumb": "/gallery/thumb/apex-summer-13.62342d3c.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter waiting on the pitch",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-14.5c77ed21.jpg",
    "thumb": "/gallery/thumb/apex-summer-14.ec8f2383.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter at the plate",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-15.4b24a24c.jpg",
    "thumb": "/gallery/thumb/apex-summer-15.fc46cea5.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter ready in the box",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-16.a3d44f27.jpg",
    "thumb": "/gallery/thumb/apex-summer-16.87962efe.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter swinging through",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-17.a8992acd.jpg",
    "thumb": "/gallery/thumb/apex-summer-17.59d1005d.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher delivering from the mound",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-18.4629a256.jpg",
    "thumb": "/gallery/thumb/apex-summer-18.1ef091f7.jpg",
    "w": 1736,
    "h": 1157,
    "alt": "Apex pitcher in stride",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-19.b10e97f2.jpg",
    "thumb": "/gallery/thumb/apex-summer-19.11b07a72.jpg",
    "w": 1913,
    "h": 1275,
    "alt": "Apex pitcher driving toward the plate",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-20.ed382b0c.jpg",
    "thumb": "/gallery/thumb/apex-summer-20.560add63.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher at the top of his leg lift",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-21.dcf682d1.jpg",
    "thumb": "/gallery/thumb/apex-summer-21.e3bb9fd5.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher following through",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-22.6599f106.jpg",
    "thumb": "/gallery/thumb/apex-summer-22.30727ec7.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex pitcher lifting his leg",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-23.5bd95aa3.jpg",
    "thumb": "/gallery/thumb/apex-summer-23.93dbfe76.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infielder tracking the ball at first base",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-24.ebbd69f2.jpg",
    "thumb": "/gallery/thumb/apex-summer-24.0564d076.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex catcher",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-25.1d72ccd9.jpg",
    "thumb": "/gallery/thumb/apex-summer-25.1fc6e34b.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex baserunner rounding the bag",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-26.66021b8c.jpg",
    "thumb": "/gallery/thumb/apex-summer-26.276449ab.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex fielder charging a ground ball",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-27.c01feebb.jpg",
    "thumb": "/gallery/thumb/apex-summer-27.71580676.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex catcher framing a pitch",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-28.d10dc1ef.jpg",
    "thumb": "/gallery/thumb/apex-summer-28.baccca3a.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex players celebrating on the field",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-29.e8da6257.jpg",
    "thumb": "/gallery/thumb/apex-summer-29.71369f10.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex team coming off the field together",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-30.17c162bb.jpg",
    "thumb": "/gallery/thumb/apex-summer-30.0f82b6ed.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex players by the dugout",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-31.ff3805cf.jpg",
    "thumb": "/gallery/thumb/apex-summer-31.02239b84.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex players heading in after an inning",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-32.62dac908.jpg",
    "thumb": "/gallery/thumb/apex-summer-32.a7afac3f.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter in his stance",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-33.975f1703.jpg",
    "thumb": "/gallery/thumb/apex-summer-33.8212d83e.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter at the plate",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-34.3342bbca.jpg",
    "thumb": "/gallery/thumb/apex-summer-34.efff1f22.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex hitter loading",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-35.4ce2ebd5.jpg",
    "thumb": "/gallery/thumb/apex-summer-35.1eab9762.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter in the box",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-36.9fe2fcba.jpg",
    "thumb": "/gallery/thumb/apex-summer-36.f0273b0e.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter ready to hit",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-37.22529f94.jpg",
    "thumb": "/gallery/thumb/apex-summer-37.f5285ea8.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter timing the pitch",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-38.c38e20a0.jpg",
    "thumb": "/gallery/thumb/apex-summer-38.5bf95053.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter with an orange bat",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-39.b22fb838.jpg",
    "thumb": "/gallery/thumb/apex-summer-39.3ae3f356.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter in his stance",
    "cat": "plate",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-40.14d6b79c.jpg",
    "thumb": "/gallery/thumb/apex-summer-40.7e954616.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher set to deliver",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-41.78d7949c.jpg",
    "thumb": "/gallery/thumb/apex-summer-41.0c6a9178.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher at his leg lift",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-42.259dafa3.jpg",
    "thumb": "/gallery/thumb/apex-summer-42.8e70ee70.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher in his windup",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-43.11d633c5.jpg",
    "thumb": "/gallery/thumb/apex-summer-43.0bdbaa24.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher lifting his leg",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-44.a7ffb033.jpg",
    "thumb": "/gallery/thumb/apex-summer-44.643da2fc.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher at the balance point",
    "cat": "mound",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-45.7217bf6a.jpg",
    "thumb": "/gallery/thumb/apex-summer-45.caf1d2d6.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex catcher receiving a pitch",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-46.d1b7925a.jpg",
    "thumb": "/gallery/thumb/apex-summer-46.f5d96fd2.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infielder ready for a ground ball",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-47.83a4be8c.jpg",
    "thumb": "/gallery/thumb/apex-summer-47.76d6a0eb.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex fielder making a throw",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-48.3ff88f81.jpg",
    "thumb": "/gallery/thumb/apex-summer-48.c9a7ce41.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex fielder throwing",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-49.a6a4e96e.jpg",
    "thumb": "/gallery/thumb/apex-summer-49.c61d22b6.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infielder fielding",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-50.3f9e404b.jpg",
    "thumb": "/gallery/thumb/apex-summer-50.ad9ef8ee.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infielder in the ready position",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-51.e6c21e1b.jpg",
    "thumb": "/gallery/thumb/apex-summer-51.f23acd5d.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infielder ready",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-52.d309661f.jpg",
    "thumb": "/gallery/thumb/apex-summer-52.f1f11779.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex fielder in motion",
    "cat": "field",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-53.380cbafb.jpg",
    "thumb": "/gallery/thumb/apex-summer-53.513b28e1.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex coaches and players",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-54.85fa4ef0.jpg",
    "thumb": "/gallery/thumb/apex-summer-54.090c3450.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex player in front of the dugout",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-55.3046adf5.jpg",
    "thumb": "/gallery/thumb/apex-summer-55.d169cc28.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex players in the dugout",
    "cat": "team",
    "year": 2026,
    "event": "July Tournament"
  },
  {
    "src": "/gallery/full/apex-summer-56.6cd6f02a.jpg",
    "thumb": "/gallery/thumb/apex-summer-56.e5bf74cb.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter making contact",
    "cat": "plate",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-57.e07645c6.jpg",
    "thumb": "/gallery/thumb/apex-summer-57.842263cd.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter driving the ball",
    "cat": "plate",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-58.1c98f0c2.jpg",
    "thumb": "/gallery/thumb/apex-summer-58.df2775b1.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter swinging through",
    "cat": "plate",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-59.75a79ffa.jpg",
    "thumb": "/gallery/thumb/apex-summer-59.eabb4be4.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter number 17 swinging",
    "cat": "plate",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-60.44ccc046.jpg",
    "thumb": "/gallery/thumb/apex-summer-60.355c8fed.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter finishing a big swing",
    "cat": "plate",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-61.a13b1c0d.jpg",
    "thumb": "/gallery/thumb/apex-summer-61.6fe41e78.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter breaking out of the box",
    "cat": "plate",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-62.bed3d338.jpg",
    "thumb": "/gallery/thumb/apex-summer-62.5239543b.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter making contact",
    "cat": "plate",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-63.573fc6b6.jpg",
    "thumb": "/gallery/thumb/apex-summer-63.9f3f817e.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex hitter in his load",
    "cat": "plate",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-64.e2e71b62.jpg",
    "thumb": "/gallery/thumb/apex-summer-64.fc5cc767.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex hitter number 14 swinging",
    "cat": "plate",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-65.dc3d75da.jpg",
    "thumb": "/gallery/thumb/apex-summer-65.2671c355.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher with a high leg kick",
    "cat": "mound",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-66.793c0736.jpg",
    "thumb": "/gallery/thumb/apex-summer-66.66101dac.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher number 3 delivering",
    "cat": "mound",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-67.ccf314bf.jpg",
    "thumb": "/gallery/thumb/apex-summer-67.20214a51.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher driving toward the plate",
    "cat": "mound",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-68.06f3add1.jpg",
    "thumb": "/gallery/thumb/apex-summer-68.c0f7cc3a.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher releasing the ball",
    "cat": "mound",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-69.879d183b.jpg",
    "thumb": "/gallery/thumb/apex-summer-69.cb2baa39.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher in his delivery",
    "cat": "mound",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-70.29db0f27.jpg",
    "thumb": "/gallery/thumb/apex-summer-70.6edc6bd3.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher at his leg lift",
    "cat": "mound",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-71.492bb999.jpg",
    "thumb": "/gallery/thumb/apex-summer-71.0d70e40f.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher following through",
    "cat": "mound",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-72.59c8474d.jpg",
    "thumb": "/gallery/thumb/apex-summer-72.82a05adb.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher finishing his delivery",
    "cat": "mound",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-73.5714421f.jpg",
    "thumb": "/gallery/thumb/apex-summer-73.08bfbd20.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex pitcher releasing a pitch",
    "cat": "mound",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-74.d5a3d05c.jpg",
    "thumb": "/gallery/thumb/apex-summer-74.29e6ff05.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex catcher receiving a pitch",
    "cat": "field",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-75.f55791d1.jpg",
    "thumb": "/gallery/thumb/apex-summer-75.b177d7d0.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex fielder leaping for the ball",
    "cat": "field",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-76.a7cd71c5.jpg",
    "thumb": "/gallery/thumb/apex-summer-76.28c5b78c.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex first baseman stretching for the out",
    "cat": "field",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-77.843d6d15.jpg",
    "thumb": "/gallery/thumb/apex-summer-77.79209c30.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infielder diving for the ball",
    "cat": "field",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-78.b24e6a3e.jpg",
    "thumb": "/gallery/thumb/apex-summer-78.885f5a43.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex player sliding into the bag",
    "cat": "field",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-79.35a83447.jpg",
    "thumb": "/gallery/thumb/apex-summer-79.fcd76035.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex infielder making a throw",
    "cat": "field",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-80.9207cca4.jpg",
    "thumb": "/gallery/thumb/apex-summer-80.8becdb8e.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex catcher framing a pitch",
    "cat": "field",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-81.12104e6c.jpg",
    "thumb": "/gallery/thumb/apex-summer-81.b02f932d.jpg",
    "w": 2000,
    "h": 1334,
    "alt": "Apex coaches meeting on the mound",
    "cat": "team",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-82.dde5efcd.jpg",
    "thumb": "/gallery/thumb/apex-summer-82.471cbc2f.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex infield huddle",
    "cat": "team",
    "year": 2026,
    "event": "Myrtle Beach"
  },
  {
    "src": "/gallery/full/apex-summer-83.bab8e3ca.jpg",
    "thumb": "/gallery/thumb/apex-summer-83.258201d0.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex player in the dugout",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-84.be611c91.jpg",
    "thumb": "/gallery/thumb/apex-summer-84.e405d0cb.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex player in the dugout",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-85.194384dc.jpg",
    "thumb": "/gallery/thumb/apex-summer-85.db19269d.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex player in the dugout",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-86.e8a7a9a9.jpg",
    "thumb": "/gallery/thumb/apex-summer-86.e9856a7c.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex coach and player in the dugout",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-87.3ea728e9.jpg",
    "thumb": "/gallery/thumb/apex-summer-87.63cd32ad.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex players before the game",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-88.d7f31d75.jpg",
    "thumb": "/gallery/thumb/apex-summer-88.b32214a3.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex players celebrating",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  },
  {
    "src": "/gallery/full/apex-summer-89.c678af45.jpg",
    "thumb": "/gallery/thumb/apex-summer-89.e46f4632.jpg",
    "w": 2000,
    "h": 1333,
    "alt": "Apex team photo",
    "cat": "team",
    "year": 2026,
    "event": "Florida"
  }
];
