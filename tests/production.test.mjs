import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync, existsSync, statSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const dist = fileURLToPath(new URL("../dist/", import.meta.url));
const sitemap = readFileSync(join(dist, "sitemap.xml"), "utf8");
const paths = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]).pathname);
const cases = paths.filter(path => path.startsWith("/work/"));
const page = path => readFileSync(join(dist, path, "index.html"), "utf8");

test("all case studies are discoverable from the prerendered homepage", () => {
  const home = page("/");
  assert.ok(cases.length > 0);
  for (const path of cases) {
    assert.ok(home.includes('href="' + path + '"'), path);
    const html = page(path);
    assert.match(html, /<h1>/);
    assert.ok(html.includes('rel="canonical" href="https://abhinayps.me' + path + '"'));
    assert.ok(html.includes('href="/#project-collection"'));
    assert.ok(!html.includes('href="/media/atlas/observatory'), "Home art must not preload on a detail page");
    assert.match(html, /rel="modulepreload" href="\/assets\/Detail-/);
    const source = html.match(/property="og:image" content="([^"]+)"/)[1];
    assert.ok(existsSync(join(dist, new URL(source).pathname)));
  }
});

test("every local link, preview, badge and font resolves in the static output", () => {
  const files = new Set();
  for (const path of paths) {
    for (const [, url] of page(path).matchAll(/(?:href|src)="(\/[^"#?]*)/g)) {
      const file = join(dist, url);
      assert.ok(existsSync(file), url);
      if (statSync(file).isDirectory()) assert.ok(existsSync(join(file, "index.html")), url);
      if (url.endsWith(".css")) files.add(file);
    }
  }
  for (const file of files) {
    for (const [, url] of readFileSync(file, "utf8").matchAll(/url\(["']?(\/[^"')]+)/g))
      assert.ok(existsSync(join(dist, url)), url);
  }
});

test("no indexable error page and no server-only paths in the sitemap", () => {
  assert.match(readFileSync(join(dist, "404.html"), "utf8"), /content="noindex"/);
  assert.ok(!paths.includes("/404.html"));
  assert.ok(paths.includes("/PythonRoadmap/"));
});
