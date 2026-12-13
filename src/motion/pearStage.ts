export interface PearSceneDef {
  id: string;
  label: string;
  selector: string;
  /** Scroll fraction range [start, end] across normalized runway [0..1] */
  start: number;
  end: number;
  /** Surface polarity under header/HUD in light theme */
  surface: "light" | "dark";
  /** Target scroll fraction when jumping directly to this scene via anchor */
  anchorFrac: number;
  /** Scene aliases / element IDs mapped to this stop */
  aliases: string[];
}

export const PEAR_RUNWAY_SVH = 1100;

export const PEAR_SCENES: PearSceneDef[] = [
  {
    id: "hero",
    label: "Thought Into Form",
    selector: "#hero",
    start: 0.0,
    end: 0.101,
    surface: "dark",
    anchorFrac: 0.0,
    aliases: ["hero", "main"],
  },
  {
    id: "breach",
    label: "Experiment 001",
    selector: ".collection .case-pair:first-child",
    start: 0.236,
    end: 0.304,
    surface: "dark",
    anchorFrac: 0.27,
    aliases: ["breach", "project-collection", "work"],
  },
  {
    id: "signalcheck",
    label: "Data tooling",
    selector: ".collection .case-pair:nth-child(2)",
    start: 0.304,
    end: 0.37,
    surface: "dark",
    anchorFrac: 0.337,
    aliases: ["signalcheck"],
  },
  {
    id: "archive",
    label: "Project archive",
    selector: ".collection .archive-block",
    start: 0.37,
    end: 0.514,
    surface: "dark",
    anchorFrac: 0.388,
    aliases: ["archive"],
  },
  {
    id: "about",
    label: "About",
    selector: "#about",
    start: 0.514,
    end: 0.582,
    surface: "dark",
    anchorFrac: 0.548,
    aliases: ["about", "quote-section"],
  },
  {
    id: "experience",
    label: "Experience",
    selector: "#experience",
    start: 0.582,
    end: 0.696,
    surface: "dark",
    anchorFrac: 0.599,
    aliases: ["experience", "highlights"],
  },
  {
    id: "achievements",
    label: "Achievements",
    selector: "#achievements",
    start: 0.696,
    end: 0.764,
    surface: "dark",
    anchorFrac: 0.73,
    aliases: ["achievements", "certifications"],
  },
  {
    id: "beyond",
    label: "Visual storytelling",
    selector: "#beyond",
    start: 0.764,
    end: 0.82,
    surface: "dark",
    anchorFrac: 0.79,
    aliases: ["beyond", "lab"],
  },
  {
    id: "skills",
    label: "Skills",
    selector: "#skills",
    start: 0.82,
    end: 0.91,
    surface: "dark",
    anchorFrac: 0.84,
    aliases: ["skills"],
  },
  {
    id: "finale",
    label: "Get in touch",
    selector: "#contact .contact-finale",
    start: 0.91,
    end: 1.0,
    surface: "dark",
    anchorFrac: 0.96,
    aliases: ["contact", "finale", "write-heading"],
  },
];

// Allocate distance by narrative complexity while keeping one wheel scroll impactful.
const weights = [3, 2.5, 2.5, 4.5, 2.5, 3.5, 3, 2.5, 4.5, 3];
const totalWeight = weights.reduce((a, b) => a + b, 0);
let accumulated = 0;
PEAR_SCENES.forEach((scene, i) => {
  const anchorLocal = (scene.anchorFrac - scene.start) / (scene.end - scene.start);
  scene.start = accumulated / totalWeight;
  accumulated += weights[i];
  scene.end = accumulated / totalWeight;
  scene.anchorFrac = scene.start + (scene.end - scene.start) * anchorLocal;
});
const BLEND = 0.009;
const NOTES_COUNT = 7;
const interior = (i: number, t: number) => PEAR_SCENES[i].start + (PEAR_SCENES[i].end - PEAR_SCENES[i].start) * t;
const ARCHIVE_S0 = interior(3, 0.10), ARCHIVE_S1 = interior(3, 0.90);
const EDU_S0 = interior(5, 0.14), EDU_S1 = interior(5, 0.86);
const NOTES_S0 = interior(8, 0.10), NOTES_S1 = interior(8, 0.90);
PEAR_SCENES[3].anchorFrac = ARCHIVE_S0;
PEAR_SCENES[5].anchorFrac = EDU_S0;
PEAR_SCENES[8].anchorFrac = NOTES_S0;

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
const span = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (t: number) => {
  const c = clamp(t);
  return c * c * (3 - 2 * c);
};

export function pearAnchorY(id: string): number | null {
  if (typeof document === "undefined") return null;
  if (!document.documentElement.classList.contains("pear-stage")) return null;
  const maxY = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const scene = PEAR_SCENES.find((s) => s.aliases.includes(id) || s.id === id);
  if (!scene) return null;
  return Math.round(scene.anchorFrac * maxY);
}

export function pearFieldNoteY(index: number): number | null {
  if (typeof document === "undefined") return null;
  if (!document.documentElement.classList.contains("pear-stage")) return null;
  const maxY = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const frac =
    NOTES_S0 + (index / Math.max(1, NOTES_COUNT - 1)) * (NOTES_S1 - NOTES_S0);
  return Math.round(frac * maxY);
}

export function pearArchiveItemY(index: number, total: number): number | null {
  if (typeof document === "undefined") return null;
  if (!document.documentElement.classList.contains("pear-stage")) return null;
  const maxY = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const frac =
    total <= 1
      ? ARCHIVE_S0
      : ARCHIVE_S0 + (index / (total - 1)) * (ARCHIVE_S1 - ARCHIVE_S0);
  return Math.round(frac * maxY);
}

export function pearEduItemY(index: number, total = 3): number | null {
  if (typeof document === "undefined") return null;
  if (!document.documentElement.classList.contains("pear-stage")) return null;
  const maxY = Math.max(
    1,
    document.documentElement.scrollHeight - window.innerHeight,
  );
  const frac =
    total <= 1 ? EDU_S0 : EDU_S0 + (index / (total - 1)) * (EDU_S1 - EDU_S0);
  return Math.round(frac * maxY);
}

export interface TheWorkSignal {
  progress: number;
  reveal: number;
  velNorm: number;
  settled?: number;
}

type ProgressListener = (p: number) => void;
type WorkSignalListener = (signal: TheWorkSignal) => void;
let heroListener: ProgressListener | null = null;
let notesListener: ProgressListener | null = null;
let archiveListener: WorkSignalListener | null = null;
let eduListener: WorkSignalListener | null = null;
let previouslyStaged = false;
let lastSignal: {
  heroP: number;
  notesP: number;
  archive: TheWorkSignal;
  edu: TheWorkSignal;
} = {
  heroP: 0,
  notesP: 0,
  archive: { progress: 0, reveal: 0, velNorm: 0 },
  edu: { progress: 0, reveal: 0, velNorm: 0 },
};

export function registerPearHero(fn: ProgressListener | null) {
  heroListener = fn;
  if (fn) fn(lastSignal.heroP);
}

export function registerPearNotes(fn: ProgressListener | null) {
  notesListener = fn;
  if (fn) fn(lastSignal.notesP);
}

export function registerPearArchive(fn: WorkSignalListener | null) {
  archiveListener = fn;
  if (fn) fn(lastSignal.archive);
}

export function registerPearEdu(fn: WorkSignalListener | null) {
  eduListener = fn;
  if (fn) fn(lastSignal.edu);
}

export function emitPearProgress(
  heroP: number,
  notesP: number,
  archive: TheWorkSignal,
  edu: TheWorkSignal,
) {
  const previous = lastSignal;
  lastSignal = { heroP, notesP, archive, edu };
  const staged = isPearStageActive();
  const reset = !staged || !previouslyStaged;
  previouslyStaged = staged;
  if (reset || heroP !== previous.heroP) heroListener?.(heroP);
  if (reset || notesP !== previous.notesP) notesListener?.(notesP);
  if (reset || archive.reveal || previous.archive.reveal) archiveListener?.(archive);
  if (reset || edu.reveal || previous.edu.reveal) eduListener?.(edu);
}

export function isPearStageActive(): boolean {
  return (
    typeof document !== "undefined" &&
    document.documentElement.classList.contains("pear-stage")
  );
}

/**
 * Compute per-scene optical state across normalized runway [0..1] + scroll velocity:
 * - Monotonic zIndex stacking (10 + idx): incoming scene always rises cleanly on top
 *   while outgoing stays solid underneath, eliminating z-index color pops & edge flashes.
 * - Full-bleed shell stays >= 1.0 scale so scene backgrounds never shrink away from screen edges.
 * - Responsive velocity motion blur (0px at rest, smooth optical blur during wheel/trackpad motion).
 */
export function computePearStageFrame(s: number, velPx = 0, settled = 0) {
  settled = clamp(settled);
  const velNorm = clamp(Math.abs(velPx) / 28);
  const velActive = clamp((velNorm - 0.028) / 0.972);
  const velSigned = clamp(velPx / 28, -1, 1);
  const velBlur = velActive > 0 ? Math.pow(velActive, 0.85) * 4.5 : 0;
  const velYShift = -velSigned * 11;

  let bestIdx = 0;
  const raw = PEAR_SCENES.map((scene, idx) => {
    const first = idx === 0;
    const last = idx === PEAR_SCENES.length - 1;

    const tIn = first
      ? 1
      : smooth(span(s, scene.start - BLEND, scene.start + BLEND));
    const tOut = last
      ? 0
      : smooth(span(s, scene.end - BLEND, scene.end + BLEND));

    const visible = tIn > 0.004 && tOut < 0.996;
    const op = visible ? tIn : 0;

    if (tIn >= 0.5 && tOut < 0.5) {
      bestIdx = idx;
    }

    const holdP = clamp(
      (s - (scene.start + BLEND * 0.75)) /
        Math.max(0.005, scene.end - scene.start - BLEND * 1.5),
    );
    const localP = clamp(
      (s - (scene.start - BLEND * 0.4)) /
        Math.max(0.01, scene.end - scene.start + BLEND * 0.8),
    );

    const enterBlur = (1 - tIn) * 24;
    const exitBlur = tOut * 22;
    const activeVelBlur = first ? (s > 0.084 ? velBlur : 0) : visible ? velBlur : 0;
    const blurPx = ((enterBlur + exitBlur) * 0.28 + activeVelBlur) * (1 - settled);

    const fgScale = 1 - 0.065 * (1 - tIn) + 0.016 * holdP + 0.055 * tOut;
    const bgScale = 1.04 + 0.12 * (1 - tIn) + 0.05 * holdP + 0.07 * tOut;
    const shellScale = first ? 1 + 0.068 * clamp(blurPx / 24) : 1;
    const fgY = (1 - tIn) * 30 - tOut * 24 + (visible ? velYShift : 0);

    return {
      scene,
      idx,
      op,
      tIn,
      tOut,
      localP,
      holdP,
      blurPx,
      fgScale,
      bgScale,
      shellScale,
      fgY,
      active: false,
      visible,
      zIndex: 10 + idx,
    };
  });

  if (!raw[bestIdx]) bestIdx = PEAR_SCENES.length - 1;
  const results = raw.map((r, i) => {
    const active = i === bestIdx;
    const op = r.op * (1 - settled) + (active ? settled : 0);
    return { ...r, op, active, visible: op > 0.004,
      fgScale: r.fgScale * (1 - settled) + settled,
      fgY: settled === 1 ? 0 : r.fgY * (1 - settled),
      shellScale: r.shellScale * (1 - settled) + settled,
    };
  });
  const best = results[bestIdx];

  const heroP = clamp(s / interior(0, 0.82));
  const notesP = clamp((s - NOTES_S0) / (NOTES_S1 - NOTES_S0));
  const archiveP = clamp((s - ARCHIVE_S0) / (ARCHIVE_S1 - ARCHIVE_S0));
  const eduP = clamp((s - EDU_S0) / (EDU_S1 - EDU_S0));

  const archiveScene = results[3];
  const eduScene = results[5];

  return {
    results,
    best,
    velNorm: velNorm * (1 - settled),
    heroP,
    notesP,
    archive: {
      progress: archiveP,
      reveal: archiveScene ? archiveScene.op : 0,
      velNorm: velNorm * (1 - settled),
      settled,
    },
    edu: {
      progress: eduP,
      reveal: eduScene ? eduScene.op : 0,
      velNorm: velNorm * (1 - settled),
      settled,
    },
  };
}
