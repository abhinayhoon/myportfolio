import { createRoot, hydrateRoot } from "react-dom/client";
import Shell from "./components/Shell";
import "./index.css";
import "./portfolio.css";
import "./atlas.css";
import "./responsive.css";

async function mount() {
  const path = location.pathname;
  const page =
    path === "/" || path === "/index.html"
      ? await import("./App").then(({ default: Home }) => <Home />)
      : await import("./components/Detail").then(({ default: Detail }) => (
          <Detail path={path} />
        ));
  const root = document.getElementById("root")!;
  const app = <Shell routeKey={path}>{page}</Shell>;
  if (root.firstElementChild) hydrateRoot(root, app);
  else createRoot(root).render(app);
}
void mount().catch(() => {
  // The prerendered document remains navigable if a chunk fails mid-deploy.
  document.documentElement.classList.remove("defer-art");
  const menu = document.querySelector(".atlas-menu");
  menu?.addEventListener("click", () => location.reload());
  menu?.setAttribute("aria-label", "Reload interactive portfolio");
});
