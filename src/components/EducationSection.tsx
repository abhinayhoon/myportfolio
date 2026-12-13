import { useRef } from "react";
import { glideTo } from "../motion/navigation";
import {
  pearEduItemY,
  registerPearEdu,
} from "../motion/pearStage";
import { useTrack } from "../motion/useTrack";
import { Lines, StarMark } from "./MotionText";

const milestones = [
  {
    kicker: "2025 to 2029",
    title: "Graphic Era Hill University",
    titleLines: ["Graphic Era", "Hill University"],
    description:
      "B.Tech in Computer Science and Engineering (Artificial Intelligence & Machine Learning), focusing on AI/ML, data structures, algorithms, and software systems.",
    focus: "B.Tech CSE (AI & ML)",
    place: "Undergraduate",
    image: "/media/atlas/observatory.webp",
    imagePos: "72% 38%",
  },
  {
    kicker: "Jan 2026 to present",
    title: "IEEE & WeCode Club",
    titleLines: ["IEEE &", "WeCode Club"],
    description:
      "Core Member at IEEE Student Branch and active member of WeCode Club, coordinating hackathons, technical events, and collaborative engineering sessions.",
    focus: "IEEE Core · WeCode",
    place: "Leadership & Community",
    image: "/media/atlas/field.webp",
    imagePos: "52% 44%",
  },
  {
    kicker: "Engineering",
    title: "Open Source & Hackathons",
    titleLines: ["Open Source &", "Hackathons"],
    description:
      "Contributing pull requests to open-source repositories, competing in coding contests, and leading team builds from concept to delivery.",
    focus: "Open Source · Team Lead",
    place: "Technical Highlights",
    image: "/media/atlas/laurel.webp",
    imagePos: "48% 42%",
  },
  {
    kicker: "2023 & 2025",
    title: "St. Peter’s School",
    titleLines: ["St. Peter’s", "School"],
    description:
      "Completed Matriculation (Class X, 2023) and Intermediate (Class XII, 2025) in Science and Mathematics.",
    focus: "Class X & Class XII",
    place: "Science & Mathematics",
    image: "/media/atlas/workshop.webp",
    imagePos: "38% 45%",
  },
];

const tickIndices = Array.from({ length: 33 }, (_, i) => i + 1);

export default function EducationSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { feedRef, tickTrackRef, playheadRef, playheadPctRef, svgRef, activeIdx } =
    useTrack(registerPearEdu, milestones, true);

  const active = milestones[activeIdx] || milestones[0];

  return (
    <section className="education page-width" id="experience" ref={sectionRef}>
      <span id="highlights" className="alias" />
      <div className="education-head edu-stage-left">
        <h2>
          <Lines
            lines={[
              <>
                My <em>journey.</em>
              </>,
            ]}
          />
        </h2>
        <div className="edu-plate">
          <StarMark className="edu-star edu-star-tl" />
          <StarMark className="edu-star edu-star-br" />
          <div className="edu-plate-visual">
            <img
              key={active.image}
              src={active.image}
              alt=""
              style={{ objectPosition: active.imagePos }}
              loading="lazy"
            />
          </div>
          <div className="edu-plate-meta">
            <span className="edu-plate-index">
              {String(activeIdx + 1).padStart(2, "0")} /{" "}
            {String(milestones.length).padStart(2, "0")}
            </span>
            <span className="edu-plate-focus">{active.focus}</span>
          </div>
          <div className="edu-plate-foot">
            <strong>{active.title}</strong>
            <small>{active.place}</small>
          </div>
        </div>
        <div
          className="edu-stops"
          role="group"
          aria-label="Jump to experience milestone"
        >
          {milestones.map((m, i) => (
            <button
              key={m.title}
              type="button"
              aria-pressed={activeIdx === i}
              onClick={() => {
                const y = pearEduItemY(i, milestones.length);
                if (y !== null) glideTo(y);
              }}
            >
              <span>{String(i + 1).padStart(2, "0")}</span>
              <em>{m.title}</em>
            </button>
          ))}
        </div>
      </div>

      <div className="work-spine edu-spine" aria-hidden="true">
        <div className="work-ticks-clip">
          <span className="work-spine-line" />
          <div className="work-ticks-track" ref={tickTrackRef}>
            <svg
              ref={svgRef}
              className="work-ticks-svg"
              viewBox="0 0 44 1000"
              preserveAspectRatio="none"
            >
              {tickIndices.map((n) => {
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

      <div className="education-list the-work-feed" ref={feedRef}>
        {milestones.map((m, i) => (
          <article
            key={m.title}
            className="the-work-beat edu-beat"
            onClick={() => {
              const y = pearEduItemY(i, milestones.length);
              if (y !== null && i !== activeIdx) glideTo(y);
            }}
          >
            <small className="work-chip">{m.kicker}</small>
            <h3>
              {m.titleLines.map((ln, li) => (
                <span className="work-ln" key={ln}>
                  <span
                    className="work-ln-i"
                    style={{ "--wli": li } as React.CSSProperties}
                  >
                    {ln}
                  </span>
                </span>
              ))}
            </h3>
            <p className="work-body">{m.description}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
