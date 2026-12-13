import { readdir, readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { dirname, join } from "node:path";
import { routes, render } from "../.ssr/entry-server.js";

const template = await readFile("dist/index.html", "utf8");
const chunks = await readdir("dist/assets");
for (const path of routes) {
  const entry = chunks.find(name => name.startsWith(path === "/" ? "App-" : "Detail-") && name.endsWith(".js"));
  const { content, tags } = render(path);
  const output = join("dist", path.endsWith("/") ? path + "index.html" : path);
  await mkdir(dirname(output), { recursive: true });
  await writeFile(
    output,
    template
      .replace(/<!--head-->[\s\S]*?<!--\/head-->/, () => tags + (entry ? `<link rel="modulepreload" href="/assets/${entry}">` : ""))
      .replace("<!--body-->", () => content),
  );
}
const urls = [
  ...routes.filter((path) => path != "/404.html"),
  "/PythonRoadmap/",
];
await writeFile(
  "dist/sitemap.xml",
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    urls
      .map(
        (path) => "<url><loc>https://abhinayps.me" + path + "</loc></url>",
      )
      .join("") +
    "</urlset>",
);
await rm(".ssr", { recursive: true, force: true });
