import { isPearStageActive, pearAnchorY, PEAR_SCENES } from "./pearStage";

export function glideTo(top: number) {
  const instant = matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: instant ? "instant" : "smooth" });
}

export function chapterElement(id: string) {
  const scene = PEAR_SCENES.find(s => s.id === id || s.aliases.includes(id));
  if (scene && (isPearStageActive() || !document.getElementById(id)))
    return document.querySelector<HTMLElement>(scene.selector);
  return document.getElementById(id);
}

export function visitChapter(id: string, initial = false) {
  const el = chapterElement(id);
  if (!el) return false;
  const top = pearAnchorY(id);
  if (!initial && location.hash !== "#" + id) {
    history.replaceState({ ...history.state, y: scrollY }, "");
    history.pushState(null, "", "#" + id);
  }
  if (top !== null) {
    // A long animated jump through every fixed scene is disorienting.
    window.scrollTo({ top, behavior: "instant" });
  } else {
    const instant = initial || Math.abs(el.getBoundingClientRect().top) > innerHeight * 2 || matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollIntoView({ behavior: instant ? "instant" : "smooth" });
  }
  // Wait until the stage has switched inert states and the dialog is closed.
  if (!initial) requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!el.hasAttribute("tabindex")) el.tabIndex = -1;
    el.focus({ preventScroll: true });
  }));
  return true;
}
