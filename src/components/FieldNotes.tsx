import { useEffect, useRef, useState } from "react";
import { demonstratedCapabilities } from "../data/site";
import { glideTo } from "../motion/navigation";
import {
  isPearStageActive,
  pearFieldNoteY,
  registerPearNotes,
} from "../motion/pearStage";
const topics = [
  ...demonstratedCapabilities.map(([title, list]) => ({
    title,
    text: list.split(" · ").join(", "),
  })),
];
export default function FieldNotes() {
  const ref = useRef<HTMLElement>(null);
  const [current, setCurrent] = useState(0);
  useEffect(() => {
    const el = ref.current!,
      stage = el.querySelector<HTMLElement>(".notes-pin")!;
    const cards = Array.from(
      stage.querySelectorAll<HTMLElement>(".depth-note"),
    );
    let previous = -1;
    let lastIdx = -1;
    const paintTravel = (rawTravel: number) => {
      if (!isPearStageActive()) { previous = -1; return; }
      const travel = Math.max(0, Math.min(1, rawTravel));
      if (previous === travel) return;
      previous = travel;
      const rawPosition = travel * (topics.length - 1);
      const floor = Math.floor(rawPosition);
      const t = Math.max(0, Math.min(1, (rawPosition - floor - .18) / .64));
      const position = floor + t * t * (3 - 2 * t);
      stage.style.setProperty("--notes-travel", String(travel));
      const compact = window.innerWidth < 760;
      const baseX = compact ? 6 : 28;
      const spreadX = compact ? 130 : 360;
      const stepY = compact ? 92 : 150;
      const stepZ = compact ? 150 : 240;
      cards.forEach((card, i) => {
        const delta = i - position;
        const opacity = Math.max(
          0,
          1 - Math.max(0, Math.abs(delta) - 0.18) * 1.35,
        );
        const side = i % 2 === 0 ? -1 : 1;
        const depthBlur = Math.max(0, Math.min(4, (Math.abs(delta) - 0.34) * 5));
        card.style.opacity = opacity.toFixed(3);
        card.style.visibility = opacity > 0.01 ? "visible" : "hidden";
        card.style.filter = Math.abs(delta) < 0.5 ? "none" : depthBlur > 0.1 ? `blur(${depthBlur.toFixed(1)}px)` : "none";
        card.style.zIndex = String(10 - Math.round(Math.abs(delta) * 4));
        card.style.transform =
          "perspective(1000px) translate3d(" +
          (side * (baseX + Math.abs(delta) * spreadX + travel * 18)).toFixed(1) +
          "px," +
          (-delta * stepY).toFixed(1) +
          "px," +
          (-delta * stepZ).toFixed(1) +
          "px)";
      });
      const nextIdx = Math.max(
        0,
        Math.min(topics.length - 1, Math.round(position)),
      );
      if (nextIdx !== lastIdx) {
        lastIdx = nextIdx;
        setCurrent(nextIdx);
      }
    };
    registerPearNotes(paintTravel);
    return () => registerPearNotes(null);
  }, []);
  function select(i: number) {
    const stageY = pearFieldNoteY(i);
    if (stageY !== null) {
      glideTo(stageY);
      return;
    }
  }
  return (
    <section id="skills" className="field-notes" ref={ref}>
      <div className="notes-pin">
        <div className="notes-sky" />
        <h2>Technical toolkit</h2>
        <div className="depth-gallery">
          {topics.map(({ title, text }) => (
            <article className="depth-note" key={title}>
              <h3>{title}</h3>
              <p>{text}.</p>
            </article>
          ))}
        </div>
        <div className="notes-controls" aria-label="Technical capabilities">
          {topics.map(({ title }, i) => (
            <button
              key={title}
              onClick={() => select(i)}
              aria-pressed={current === i}
              aria-label={title}
            >
              {String(i + 1).padStart(2, "0")}
            </button>
          ))}
        </div>
        <div className="portable-notes">
          {topics.map(({ title, text }) => (
            <details key={title}>
              <summary>{title}</summary>
              <p>{text}.</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}
