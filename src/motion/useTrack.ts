import { useEffect, useRef, useState } from "react";
import { isPearStageActive, type TheWorkSignal } from "./pearStage";
import { updateTheWorkTrack } from "./theWork";

type Subscription = (apply: ((signal: TheWorkSignal) => void) | null) => void;

// Cache geometry between layout changes. Neither scrolling nor settling measures
// the feed, and the two tracks never run while another chapter is active.
export function useTrack(register: Subscription, items: readonly unknown[], education = false) {
  const feedRef = useRef<HTMLDivElement>(null);
  const tickTrackRef = useRef<HTMLDivElement>(null);
  const playheadRef = useRef<HTMLDivElement>(null);
  const playheadPctRef = useRef<HTMLSpanElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const feed = feedRef.current;
    const svg = svgRef.current;
    if (!feed || !svg) return;
    const ticks = Array.from(svg.querySelectorAll<SVGLineElement>("line[data-tick]"),
      (el, i) => ({ el, frac: (i + 1) / 34, long: (i + 1) % 5 === 0 }));
    const beats = Array.from(feed.querySelectorAll<HTMLElement>(".the-work-beat"));
    const tickTrack = tickTrackRef.current;
    const playhead = playheadRef.current;
    const playheadLabel = playheadPctRef.current;
    let step = education ? 210 : 128;
    let last = -1;
    let current: TheWorkSignal | null = null;
    const clear = () => {
      if (last < 0) return;
      last = -1;
      for (const el of beats) {
        el.classList.remove("is-active");
        el.removeAttribute("style");
      }
      tickTrack?.removeAttribute("style");
      playhead?.removeAttribute("style");
      for (const t of ticks) {
        t.el.setAttribute("x2", t.long ? "14" : "7");
        t.el.style.removeProperty("opacity");
      }
    };
    const apply = (signal: TheWorkSignal) => {
      current = signal;
      if (!isPearStageActive()) return clear();
      if (!signal.reveal) return;
      const index = updateTheWorkTrack({
        ...signal, ticks, tickTrack, playhead, playheadLabel, beats, stepPx: step,
      });
      if (index !== last) {
        last = index;
        setActiveIdx(index);
      }
    };
    const sizes = new Map<Element, number>();
    const observer = new ResizeObserver(entries => {
      if (!isPearStageActive()) return;
      for (const e of entries) sizes.set(e.target, e.borderBoxSize?.[0]?.blockSize ?? e.contentRect.height);
      const height = sizes.get(feed) ?? 0;
      const base = education ? Math.min(300, height * .42) : Math.min(182, height * .32);
      step = Math.max(education ? 210 : 128, base, ...beats.map(el => (sizes.get(el) ?? 0) + 22));
      if (current?.reveal) apply(current);
    });
    observer.observe(feed);
    beats.forEach(el => observer.observe(el));
    register(apply);
    return () => {
      register(null);
      observer.disconnect();
      clear();
    };
  }, [items, register, education]);

  return { feedRef, tickTrackRef, playheadRef, playheadPctRef, svgRef, activeIdx };
}
