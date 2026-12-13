import { renderToString } from "react-dom/server";
import Shell from "./components/Shell";
import Home from "./App";
import Detail from "./components/Detail";
import { name, profiles, site } from "./data/site";
import { projects } from "./data/projects";

export const routes = [
  "/",
  ...projects.map((p) => "/work/" + p.slug + "/"),
  "/404.html",
];

export function render(path: string) {
  const slug = path.split("/")[2];
  const project = projects.find((p) => p.slug === slug);
  const home = path === "/";
  const missing = path === "/404.html";

  const title = home
    ? name
    : (project?.title || "Page not found") + " | " + name;
  const description =
    project?.summary ||
    "Abhinay Pratap Singh is a computer science engineer building across machine learning, systems architecture, and expressive web interfaces.";

  const person = {
    "@type": "Person",
    "@id": site + "/#person",
    name,
    url: site,
    sameAs: profiles.map((p) => p[1]),
    image: site + "/media/portrait-840.webp",
    description:
      "Computer science engineer building across machine learning, systems architecture, and expressive web interfaces.",
    affiliation: {
      "@type": "EducationalOrganization",
      name: "Graphic Era Hill University",
    },
  };

  const schema = home
    ? person
    : project
      ? {
          "@type": "SoftwareSourceCode",
          name: project.title,
          description,
          codeRepository: project.repo,
          author: person,
          url: site + path,
        }
      : null;

  const content = renderToString(
    <Shell routeKey={path}>{home ? <Home /> : <Detail path={path} />}</Shell>,
  );

  const esc = (s: string) =>
    s
      .replaceAll("&", "&amp;")
      .replaceAll('"', "&quot;")
      .replaceAll("<", "&lt;");

  const og = project ? project.image : "/media/social.jpg";
  const tags = [
    home ? '<link rel="preload" as="image" fetchpriority="high" media="(max-aspect-ratio: 7/10)" href="/media/atlas/observatory-tall.webp"><link rel="preload" as="image" fetchpriority="high" media="(aspect-ratio > 7/10)" href="/media/atlas/observatory.webp">' : "",
    "<title>" + esc(title) + "</title>",
    '<meta name="description" content="' + esc(description) + '">',
    '<link rel="canonical" href="' + site + path + '">',
    ...Object.entries({
      "og:title": title,
      "og:description": description,
      "og:url": site + path,
      "og:type": "website",
      "og:image": site + og,
      "og:image:alt":
        project?.imageAlt ||
        "Portrait of Abhinay Pratap Singh",
      "og:site_name": name,
      "twitter:card": "summary_large_image",
      "twitter:title": title,
      "twitter:description": description,
      "twitter:image": site + og,
      "twitter:image:alt": project?.imageAlt || "Abhinay Pratap Singh",
    }).map(
      ([property, value]) =>
        '<meta ' + (property.startsWith("twitter:") ? "name" : "property") + '="' + property + '" content="' + esc(value) + '">',
    ),
    schema
      ? '<script type="application/ld+json">' +
        JSON.stringify({
          "@context": "https://schema.org",
          ...schema,
        }).replaceAll("<", "\\u003c") +
        "</script>"
      : "",
    missing ? '<meta name="robots" content="noindex">' : "",
  ].join("\n");

  return { content, tags };
}
