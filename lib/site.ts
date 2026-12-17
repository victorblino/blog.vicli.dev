export const SITE = {
  url: "https://blog.vicli.dev",
  name: "vicli.dev",
  title: "Blog · vicli.dev",
  description: "Blog de Victor B. Lino.",
  language: "pt-BR",
  locale: "pt_BR",
  author: { name: "Victor B. Lino", url: "https://vicli.dev" },
};

export const siteOpenGraph = {
  siteName: SITE.name,
  locale: SITE.locale,
  title: SITE.title,
  description: SITE.description,
};

export const absoluteUrl = (path: string) => new URL(path, SITE.url).href;

export const jsonLd = (data: object) =>
  JSON.stringify({ "@context": "https://schema.org", ...data }).replace(
    /</g,
    "\\u003c",
  );
