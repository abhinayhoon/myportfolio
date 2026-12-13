import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { projects } from "../data/projects";
import { glideTo } from "../motion/navigation";
import {
  isPearStageActive,
  pearArchiveItemY,
  registerPearArchive,
} from "../motion/pearStage";
import { useTrack } from "../motion/useTrack";
import { Icon } from "./Icon";
import { Lines, StarMark } from "./MotionText";

const breachLenses = [
  {
    label: "01 · Mercury Entity",
    detail:
      "A Three.js surface reacts to pointer sculpting, device tilt, or optional webcam MediaPipe hand tracking, making the transfer feel physical rather than an upload bar.",
  },
  {
    label: "02 · WebRTC + SHA-256",
    detail:
      "Files stay in browser memory with zero permanent server storage. Payloads stream chunk-by-chunk across WebRTC with per-file SHA-256 verification and mid-stream resume.",
  },
  {
    label: "03 · Pairing & Relay",
    detail:
      "Devices link via a 6-character code or QR scan over WebSocket signaling, using STUN direct routes and authenticated TURN relays across symmetric NATs.",
  },
];

const signalChecks = [
  {
    label: "Schema & Type",
    note: "Flags unexpected columns, missing required headers, or silent numeric-to-string coercions before inference starts.",
  },
  {
    label: "Mean & Bounds",
    note: "Measures candidate shifts relative to the reference range (e.g. breaks +435%, session_minutes +218%).",
  },
  {
    label: "JSON CI Gate",
    note: "Emits plain-text terminal diagnostics for humans and structured JSON reports for automated pipelines.",
  },
];

const archiveTicks = Array.from({ length: 33 }, (_, i) => i + 1);

export default function Works() {
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");
  const [breachTab, setBreachTab] = useState(0);
  const [signalTab, setSignalTab] = useState(0);
  useLayoutEffect(() => {
    const saved = history.state?.archive;
    if (saved) {
      // History is only available after hydration. Restore before measuring the saved row.
      // oxlint-disable-next-line react/set-state-in-effect
      setCategory(saved.category);
      setSearch(saved.search);
      setBreachTab(saved.breachTab);
      setSignalTab(saved.signalTab);
    }
  }, []);
  useEffect(() => {
    const save = () => history.replaceState({
      ...history.state, archive: { category, search, breachTab, signalTab }
    }, "");
    const onLink = (e: MouseEvent) => {
      if ((e.target as Element)?.closest?.('a[href^="/work/"]')) save();
    };
    document.addEventListener("click", onLink);
    window.addEventListener("pagehide", save);
    return () => {
      document.removeEventListener("click", onLink);
      window.removeEventListener("pagehide", save);
    };
  }, [category, search, breachTab, signalTab]);

  const keyboardNavRef = useRef(false);

  const breach = projects.find((p) => p.slug === "breach")!;
  const signalcheck = projects.find((p) => p.slug === "signalcheck")!;

  const filtered = useMemo(
    () =>
      projects.filter(
        (p) =>
          (category === "All" || p.category === category) &&
          [p.title, p.summary, ...p.stack]
            .join(" ")
            .toLowerCase()
            .includes(search.trim().toLowerCase()),
      ),
    [category, search],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Tab") keyboardNavRef.current = true;
    };
    const onPointer = () => {
      keyboardNavRef.current = false;
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onPointer, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onPointer, true);
    };
  }, []);

  const { feedRef, tickTrackRef, playheadRef, playheadPctRef, svgRef, activeIdx } =
    useTrack(registerPearArchive, filtered);

  const clampedIdx = Math.min(
    Math.max(0, filtered.length - 1),
    Math.max(0, activeIdx),
  );
  const showcaseProject =
    filtered[clampedIdx] ||
    filtered[0] ||
    null;
  const showcaseNum = showcaseProject
    ? filtered.indexOf(showcaseProject) + 1
    : 0;

  return (
    <section
      className="collection"
      id="project-collection"
      aria-label="Projects"
    >
      <div className="case-track page-width">
        <div className="case-entries">
          <div className="case-pair" id="breach">
            <div className="case-visual mercury">
              <a href="/work/breach/" aria-label="Read the BREACH case study">
                <img
                  src="/work/breach.webp"
                  alt={breach.imageAlt}
                  loading="lazy"
                  width="1280"
                  height="672"
                />
              </a>
            </div>
            <div className="case-writing">
              <p className="kicker">Peer-to-peer transfer</p>
              <h3>
                <Lines lines={[<>Inside <em>BREACH.</em></>]} />
              </h3>
              <p>
                Pair two devices and throw a file across screens. A liquid-metal
                sculpture gives the transfer a shape you can move with your
                hand.
              </p>
              <div
                className="case-tabs"
                role="group"
                aria-label="BREACH engineering breakdown"
              >
                {breachLenses.map((lens, i) => (
                  <button
                    key={lens.label}
                    aria-pressed={breachTab === i}
                    onClick={() => setBreachTab(i)}
                  >
                    {["Sculpture", "Transport", "Pairing"][i]}
                  </button>
                ))}
              </div>
              <p className="case-excerpt" key={"b-" + breachTab}>
                {breachLenses[breachTab].detail}
              </p>
              <div className="case-links">
                <a href="/work/breach/">
                  Case study <Icon name="right" size={14} />
                </a>
                <a href={breach.repo}>
                  Source <Icon name="ne" size={14} />
                </a>
              </div>
            </div>
          </div>
          <div className="case-pair" id="signalcheck">
            <div className="case-visual data-visual">
              <a
                href="/work/signalcheck/"
                aria-label="Read the SignalCheck case study"
              >
                <img
                  src={signalcheck.image}
                  alt={signalcheck.imageAlt}
                  loading="lazy"
                  width="1280"
                  height="800"
                />
              </a>
            </div>
            <div className="case-writing">
              <p className="kicker">Data tooling</p>
              <h3>
                <Lines lines={[<>Before the <em>model.</em></>]} />
              </h3>
              <p>
                SignalCheck compares a new CSV with a trusted reference. A
                changed column or an unfamiliar label shows up before the data
                reaches inference.
              </p>
              <div
                className="case-tabs"
                role="group"
                aria-label="SignalCheck checks"
              >
                {signalChecks.map((check, i) => (
                  <button
                    key={check.label}
                    aria-pressed={signalTab === i}
                    onClick={() => setSignalTab(i)}
                  >
                    {["Schema", "Bounds", "CI output"][i]}
                  </button>
                ))}
              </div>
              <p className="case-excerpt" key={"s-" + signalTab}>
                {signalChecks[signalTab].note}
              </p>
              <div className="case-links">
                <a href="/work/signalcheck/">
                  Case study <Icon name="right" size={14} />
                </a>
                <a href={signalcheck.repo}>
                  Source <Icon name="ne" size={14} />
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="wrap archive-block" id="archive">
        <div className="archive-top">
          <div className="section-head" data-reveal="">
            <div>
              <h3 className="archive-heading">
                <Lines lines={["Browse the projects"]} />
              </h3>
            </div>
            <span className="index-count">
              {String(filtered.length).padStart(2, "0")} builds
            </span>
          </div>

          <div className="filters" data-reveal="">
            <label className="project-search">
              <Icon name="search" size={16} />
              <input
                type="search"
                aria-label="Search projects"
                placeholder="Search by project, language, or system"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                }}
              />
            </label>
            <label className="filter-select">
              Discipline{" "}
              <select
                aria-label="Filter by discipline"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                }}
              >
                {["All", ...new Set(projects.map((p) => p.category))].map(
                  (c) => (
                    <option key={c}>{c}</option>
                  ),
                )}
              </select>
            </label>
          </div>
        </div>

        <p className="sr" role="status">
          {filtered.length} matching projects
        </p>

        {filtered.length ? (
          <div className="archive-stage">
            {showcaseProject && (
              <aside className="archive-showcase" aria-live="polite">
                <div className="archive-showcase-card">
                  <StarMark className="archive-star archive-star-tl" />
                  <StarMark className="archive-star archive-star-br" />
                  <div className="archive-showcase-head">
                    <span className="archive-showcase-idx">
                      {String(showcaseNum).padStart(2, "0")} /{" "}
                      {String(filtered.length).padStart(2, "0")}
                    </span>
                    <span className="archive-showcase-cat">
                      {showcaseProject.category} · {showcaseProject.status}
                    </span>
                  </div>
                  <a
                    className="archive-showcase-media"
                    href={"/work/" + showcaseProject.slug + "/"}
                  >
                    <img
                      loading="lazy" key={showcaseProject.slug}
                      src={showcaseProject.image}
                      alt={showcaseProject.imageAlt}
                      width="1280"
                      height={showcaseProject.slug === "breach" ? 672 : 800}
                    />
                  </a>
                  <div className="archive-showcase-copy">
                    <h4>{showcaseProject.title}</h4>
                    <p>{showcaseProject.summary}</p>
                    <span className="archive-showcase-stack">
                      {showcaseProject.stack.slice(0, 4).join(" · ")}
                    </span>
                    <div className="case-links">
                      <a href={"/work/" + showcaseProject.slug + "/"}>
                        Case study <Icon name="right" size={14} />
                      </a>
                      {showcaseProject.live && (
                        <a href={showcaseProject.live}>
                          Live <Icon name="ne" size={14} />
                        </a>
                      )}
                      <a href={showcaseProject.repo}>
                        Source <Icon name="ne" size={14} />
                      </a>
                    </div>
                  </div>
                </div>
              </aside>
            )}

            <div className="work-spine archive-spine" aria-hidden="true">
              <div className="work-ticks-clip">
                <span className="work-spine-line" />
                <div className="work-ticks-track" ref={tickTrackRef}>
                  <svg
                    ref={svgRef}
                    className="work-ticks-svg"
                    viewBox="0 0 44 1000"
                    preserveAspectRatio="none"
                  >
                    {archiveTicks.map((n) => {
                      const y = ((n / 34) * 1000).toFixed(1);
                      const long = n % 5 === 0;
                      return (
                        <line
                          key={n}
                          data-tick={n}
                          x1="1"
                          x2={long ? "14" : "7"}
                          y1={y}
                          y2={y}
                        />
                      );
                    })}
                  </svg>
                </div>
              </div>
              <div className="work-playhead" ref={playheadRef}>
                <i />
                <span ref={playheadPctRef}>00%</span>
              </div>
            </div>

            <div
              className="work-list the-work-feed"
              ref={feedRef}
            >
              {filtered.map((p, idx) => (
                <a
                  href={"/work/" + p.slug + "/"}
                  className="project-row the-work-beat"
                  key={p.slug}
                  onFocus={() => {
                    if (
                      keyboardNavRef.current &&
                      isPearStageActive() &&
                      idx !== activeIdx
                    ) {
                      const y = pearArchiveItemY(idx, filtered.length);
                      if (y !== null) glideTo(y);
                    }
                  }}
                >
                  <div className="thumb">
                    <img
                      src={p.slug === "campuseats" ? p.image : "/work/thumbs/" + p.slug + ".webp"}
                      alt=""
                      width="160"
                      height={p.slug === "breach" ? 84 : 100}
                      loading="lazy"
                    />
                  </div>
                  <div className="row-title">
                    <span className="meta work-chip">{p.category}</span>
                    <h4>
                      <span className="work-ln">
                        <span className="work-ln-i">{p.title}</span>
                      </span>
                    </h4>
                    <p className="row-summary work-body">{p.summary}</p>
                  </div>
                  <div className="row-meta work-body">
                    <span className="row-status">{p.status}</span>
                    <span className="row-stack">
                      {p.stack.slice(0, 3).join(" · ")}
                    </span>
                  </div>
                  <Icon name="ne" />
                </a>
              ))}
            </div>
          </div>
        ) : (
          <div className="empty">
            <p>No projects match this filter.</p>
            <button
              className="underlink"
              onClick={() => {
                setCategory("All");
                setSearch("");
              }}
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
