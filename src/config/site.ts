export const site = {
  name: "Dinnar Haider",
  description: "A personal collection of projects, lessons, and writing.",
  intro: "",
  biography: "",
  education: "",
  interests: "",
  now: "",
  philosophy: "",
  photo: "",
  calligraphy: "علم",
  cv: "",
  email: "",
  socials: [] as { name: string; url: string }[],
  substack: "https://substack.com/@dinnarhaider",
  feed: process.env.SUBSTACK_FEED || "",
  url: process.env.SITE_URL?.replace(/\/$/, "") || "",
  featured: [] as string[],
  preview:
    process.env.PREVIEW_CONTENT === "true" ||
    (process.env.PREVIEW_CONTENT === undefined &&
      process.env.NODE_ENV === "development"),
  theme: "light",
  quality: "auto" as "auto" | "high" | "medium" | "low" | "still",
};
export const sections = ["about", "projects", "learn", "writing"] as const;
export const studies = ["Continuum", "Assembly", "Orbit", "Folio"];
