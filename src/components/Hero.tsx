import { useEffect, useRef } from "react";
import { Icon } from "./Icon";
import { visitChapter } from "../motion/navigation";
import { isPearStageActive, registerPearHero } from "../motion/pearStage";

export default function Hero() {
  const chapter = useRef<HTMLElement>(null);
  useEffect(() => {
    const el = chapter.current!;
    let previous = -1;
    const heroPanel = el.querySelector<HTMLElement>(".atlas-first");
    const gardenPanel = el.querySelector<HTMLElement>(".atlas-second");
    const paintValue = (rawP: number) => {
      if (!isPearStageActive()) { previous = -1; return; }
      const clamped = Math.max(0, Math.min(1, rawP));
      if (previous === clamped) return;
      previous = clamped;
      const clamp = (v: number) => Math.max(0, Math.min(1, v));
      const span = (a: number, b: number) => clamp((clamped - a) / (b - a));
      const smooth = (t: number) => {
        const c = clamp(t);
        return c * c * (3 - 2 * c);
      };
      const pedestal = smooth(span(0.02, 0.48));
      const tendIn = smooth(span(0.24, 0.46));
      const tendOut = smooth(span(0.62, 0.84));
      const tendOpacity = Math.max(0, tendIn * (1 - tendOut));
      const tendZoom = smooth(span(0.24, 0.84));
      const orchard = smooth(span(0.54, 0.86));
      const heroInk = 1 - smooth(span(0.40, 0.61));
      const gardenInk = smooth(span(0.43, 0.70));
      const heroExit = smooth(span(0.88, 1));
      el.style.setProperty("--pedestal", pedestal.toFixed(4));
      el.style.setProperty("--tend-op", tendOpacity.toFixed(4));
      el.style.setProperty("--tend-veil", (tendOpacity * 0.88).toFixed(4));
      el.style.setProperty("--tend-zoom", tendZoom.toFixed(4));
      el.style.setProperty("--garden-layer", orchard.toFixed(4));
      el.style.setProperty("--hero-ink", heroInk.toFixed(4));
      el.style.setProperty("--garden-ink", gardenInk.toFixed(4));
      el.style.setProperty("--hero-exit", heroExit.toFixed(4));
      el.style.setProperty("--drift", clamped.toFixed(4));
      const panel = clamped > 0.56 ? "garden" : "first";
      if (el.dataset.heroPanel === panel) return;
      el.dataset.heroPanel = panel;
      if (heroPanel) heroPanel.inert = clamped > 0.56;
      if (gardenPanel) gardenPanel.inert = clamped <= 0.56;
    };
    registerPearHero(paintValue);
    return () => registerPearHero(null);
  }, []);
  return (
    <section
      ref={chapter}
      className="atlas-run"
      id="hero"
      aria-label="Introduction and practice"
    >
      <div className="atlas-pin">
        <div className="atlas-first">
          <div className="atlas-art" aria-hidden="true">
            <div className="atlas-art-plate" />
          </div>
          <svg
            className="orbital-map"
            aria-hidden="true"
            viewBox="0 0 1440 900"
            preserveAspectRatio="xMidYMid slice"
          >
            <g>
              {[73, 116, 170, 248, 365, 531, 710, 930].map((r, i) => (
                <circle
                  key={r}
                  cx="1010"
                  cy="86"
                  r={r}
                  strokeDasharray={i % 2 ? "1 4 2 5" : "1 3"}
                />
              ))}
            </g>
          </svg>
          <div className="atlas-grid" aria-hidden="true">
            <i />
            <i />
          </div>
          <div className="atlas-lead">
            <h1>Abhinay Pratap Singh.</h1>
            <p>
              Computer Science · Artificial Intelligence &amp; Machine Learning
              <br />
              Engineering high-craft software across intelligence, infrastructure, and the web.
            </p>
            <a
              className="ink-button"
              href="#project-collection"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && visitChapter("project-collection"))
                  e.preventDefault();
              }}
            >
              View my work <Icon name="right" size={13} />
            </a>
          </div>
          <div className="atlas-caption">
            <small>Philosophy</small>
            <p>
              First principles. Clean architecture. Relentless execution.
            </p>
          </div>
        </div>
        <div className="atlas-tend" aria-hidden="true">
          <div className="atlas-tend-veil" />
          <div className="atlas-tend-plate" />
        </div>
        <div className="atlas-second">
          <div className="atlas-garden" />
          <div className="garden-copy">
            <h2>
              Engineering,
              <br />
              without compromise.
            </h2>
            <p>
              I design and ship complete systems across machine learning,
              real-time infrastructure, and expressive interfaces built to set
              a higher standard.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
