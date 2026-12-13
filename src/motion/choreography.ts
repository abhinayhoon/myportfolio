import { useLayoutEffect } from "react";
import { PEAR_SCENES, PEAR_RUNWAY_SVH, computePearStageFrame, emitPearProgress } from "./pearStage";
import { visitChapter } from "./navigation";

const clamp = (v: number) => Math.max(0, Math.min(v, 1));
const smooth = (x: number) => x * x * (3 - 2 * x);
const span = (x: number, from: number, to: number) => clamp((x - from) / (to - from));
const stageQuery = "(min-width: 1000px) and (min-height: 680px) and (pointer: fine) and (hover: hover) and (prefers-reduced-motion: no-preference)";

function setText(el: HTMLElement, value: string) {
  if (el.textContent !== value) el.textContent = value;
}

export function usePortfolioChoreography() {
  useLayoutEffect(() => {
    const root = document.documentElement;
    const query = matchMedia(stageQuery);
    const scenes = PEAR_SCENES.map(s => document.querySelector<HTMLElement>(s.selector)!);
    const label = document.querySelector<HTMLElement>(".pear-hud-label")!;
    const pct = document.querySelector<HTMLElement>(".pear-hud-pct")!;
    const cursor = document.querySelector<HTMLElement>(".pear-hud-cursor")!;
    const nav = document.querySelector<HTMLElement>(".atlas-nav")!;
    const compact = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection?.saveData;
    const art = "IntersectionObserver" in window ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("with-art");
        art?.unobserve(entry.target);
      }
    }, { rootMargin: "60% 0px" }) : null;
    let stage = false, active = 0, raf = 0, max = 1;
    let offsets: number[] = [];
    let lastY = scrollY, lastTime = 0, lastMove = 0;
    let visible = new Set<number>();
    let slowFrames = 0;
    let simple = false;
    const measure = () => {
      max = Math.max(1, root.scrollHeight - innerHeight);
      if (!stage) offsets = scenes.map(el => el.getBoundingClientRect().top + scrollY);
    };
    const draw = (now: number, snap = false) => {
      raf = 0;
      if (document.hidden) return;
      const y = Math.min(max, Math.max(0, scrollY));
      const progress = y / max;
      const pctText = String(Math.round(progress * 100)).padStart(2, "0") + "%";
      setText(pct, pctText);
      if (!stage) {
        // Only the small header changes during native scrolling. No geometry reads.
        let index = 0;
        while (index + 1 < offsets.length && offsets[index + 1] <= y + innerHeight * .32) index++;
        if (index !== active || snap) setText(label, PEAR_SCENES[index].label);
        active = index;
        nav.classList.toggle("is-scrolled", y > 60);
        return;
      }
      cursor.style.top = (progress * 100).toFixed(2) + "%";
      const delta = y - lastY;
      // A fine pointer does not imply a fast GPU. Sustained missed frames
      // drop secondary motion for this visit, while keeping the same scenes.
      const dt = now - lastTime;
      if (!simple && delta && !snap && lastTime) {
        slowFrames = dt > 38 && dt < 350 ? slowFrames + 1 : 0;
        if (slowFrames >= 3) {
          simple = true;
          for (const el of scenes) {
            for (const key of Array.from(el.style)) {
              if (key.startsWith("--scene-") || key.endsWith("-p")) el.style.removeProperty(key);
            }
          }
          root.classList.add("light-motion");
        }
      }
      const velocity = snap || simple ? 0 : delta * 16.67 / Math.max(6, dt);
      lastY = y;
      lastTime = now;
      if (delta || snap) lastMove = snap ? -Infinity : now;
      const settled = smooth(span(now - lastMove, 45, simple ? 120 : 235));
      const frame = computePearStageFrame(progress, velocity, settled);
      active = frame.best.idx;
      if (snap || root.dataset.pearScene !== frame.best.scene.id) {
        scenes[active - 1]?.classList.add("with-art");
        scenes[active].classList.add("with-art");
        scenes[active + 1]?.classList.add("with-art");
      }
      if (root.dataset.pearScene !== frame.best.scene.id) {
        root.dataset.pearScene = frame.best.scene.id;
        setText(label, frame.best.scene.label);
      }
      const next = new Set<number>();
      for (const r of frame.results) {
        const el = scenes[r.idx];
        if (!r.visible) {
          if (visible.has(r.idx)) {
            el.classList.add("scene-hidden");
            el.inert = true;
            el.style.visibility = "hidden";
            el.style.opacity = "0";
            el.style.removeProperty("--ambient-state");
          }
          continue;
        }
        next.add(r.idx);
        if (!visible.has(r.idx)) {
          el.classList.remove("scene-hidden");
          el.style.visibility = "visible";
          el.style.zIndex = String(r.zIndex);
          el.style.setProperty("--ambient-state", "running");
        }
        if (el.inert === r.active) el.inert = !r.active;
        el.style.opacity = r.op.toFixed(4);
        const put = (key: string, value: number, unit = "") =>
          el.style.setProperty("--" + key, value.toFixed(4) + unit);
        if (simple) {
          put("scene-fg-y", 0, "px");
          put("scene-fg-scale", 1);
          put("scene-hold", 0);
          put("scene-settled", settled);
          if (r.scene.id === "beyond") put("wipe-p", smooth(span(r.localP, .18, .78)));
          continue;
        }
        put("scene-fg-y", r.fgY, "px");
        put("scene-fg-scale", r.fgScale);
        put("scene-bg-scale", r.bgScale);
        put("scene-local", r.localP);
        put("scene-hold", r.holdP);
        // The camera moves as a unit. Keep the typography in focus.
        if (r.scene.id === "hero") {
          put("scene-settled", settled);
          put("scene-shell-scale", r.shellScale);
          continue;
        }
        const lp = Math.max(r.localP, r.active ? settled * .48 : 0);
        const enter = 1 - (1 - span(lp, .01, .31)) ** 3;
        put("line-p", enter);
        put("words-p", span(lp, .03, .36));
        put("rev-p", enter);
        put("vis-p", enter);
        switch (r.scene.id) {
          case "about": put("profile-p", enter); break;
          case "experience": put("edu-p", enter); break;
          case "beyond":
            put("optical-p", enter);
            put("wipe-p", smooth(span(lp, .18, .78)));
            break;
          case "skills": put("notes-enter", enter); break;
          case "finale":
            put("finale-p", smooth(span(lp, .06, .76)));
            put("finale-footer-p", Math.max(settled, smooth(span(lp, .48, .86))));
            put("finale-end-p", Math.max(settled, smooth(span(lp, .7, .96))));
        }
      }
      visible = next;
      emitPearProgress(frame.heroP, frame.notesP, frame.archive, frame.edu);
      if (settled < 1) schedule();
    };
    function schedule() {
      if (!raf && !document.hidden) raf = requestAnimationFrame(draw);
    }
    function reset() {
      cancelAnimationFrame(raf);
      raf = 0;
      visible.clear();
      root.classList.remove("pear-stage", "has-choreography", "light-motion");
      slowFrames = 0;
      simple = false;
      root.style.removeProperty("--pear-runway");
      delete root.dataset.pearScene;
      nav.classList.remove("is-scrolled");
      scenes.forEach(el => {
        el.classList.remove("scene-hidden");
        el.inert = false;
        el.removeAttribute("style");
      });
      for (const el of scenes[0].querySelectorAll<HTMLElement>("[inert]")) el.inert = false;
      delete scenes[0].dataset.heroPanel;
      emitPearProgress(0, 0, { progress: 0, reveal: 0, velNorm: 0 }, { progress: 0, reveal: 0, velNorm: 0 });
    }
    const configure = (initial = false) => {
      const previous = active;
      const next = query.matches && !compact;
      if (!initial && next === stage) return;
      if (!initial) reset();
      art?.disconnect();
      stage = next;
      if (!stage) for (const el of scenes) art?.observe(el);
      if (stage) {
        root.style.setProperty("--pear-runway", PEAR_RUNWAY_SVH + "svh");
        root.classList.add("pear-stage", "has-choreography");
        scenes.forEach(el => {
          el.classList.add("scene-hidden");
          el.inert = true;
          el.style.visibility = "hidden";
        });
      }
      measure();
      if (!initial) visitChapter(PEAR_SCENES[previous].id, true);
      draw(performance.now(), true);
    };
    const onMode = () => configure();
    const resize = () => {
      const frac = lastY / max;
      measure();
      if (stage) window.scrollTo({ top: max * frac, behavior: "instant" });
      schedule();
    };
    const restore = () => {
      cancelAnimationFrame(raf);
      measure();
      const y = history.state?.y;
      if (typeof y === "number") window.scrollTo({ top: y, behavior: "instant" });
      else if (location.hash) visitChapter(location.hash.slice(1), true);
      draw(performance.now(), true);
    };
    const save = () => history.replaceState({ ...history.state, y: scrollY }, "");
    const onLink = (e: MouseEvent) => {
      const anchor = (e.target as Element)?.closest?.("a");
      if (anchor && !e.defaultPrevented && anchor.pathname.startsWith("/work/")) save();
    };
    const visibility = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      if (!document.hidden) draw(performance.now(), true);
    };
    const previousRestoration = history.scrollRestoration;
    history.scrollRestoration = "manual";
    configure(true);
    if (location.hash || history.state?.y) restore();
    const onRestore = () => {
      if (history.state?.archive) restore();
    };
    const restoreFrame = requestAnimationFrame(onRestore);
    query.addEventListener("change", onMode);
    const observer = new ResizeObserver(() => { if (!stage) { measure(); schedule(); } });
    observer.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", resize);
    window.addEventListener("popstate", restore);
    window.addEventListener("pagehide", save);
    document.addEventListener("click", onLink);
    document.addEventListener("visibilitychange", visibility);
    return () => {
      history.scrollRestoration = previousRestoration;
      cancelAnimationFrame(restoreFrame);
      query.removeEventListener("change", onMode);
      art?.disconnect();
      observer.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", resize);
      window.removeEventListener("popstate", restore);
      window.removeEventListener("pagehide", save);
      document.removeEventListener("click", onLink);
      document.removeEventListener("visibilitychange", visibility);
      reset();
    };
  }, []);
}
