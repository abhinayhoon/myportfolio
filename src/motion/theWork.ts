export interface WorkTick {
  el: SVGLineElement;
  frac: number;
  long: boolean;
}

export interface TheWorkTrackInput {
  progress: number;
  reveal: number;
  settled?: number;
  velNorm: number;
  ticks: WorkTick[];
  tickTrack: HTMLElement | null;
  playhead: HTMLElement | null;
  playheadLabel: HTMLElement | null;
  beats: HTMLElement[];
  stepPx: number;
}

const clamp = (v: number, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));

/**
 * Drives the vertical tick spine, playhead needle, and stacked editorial beats
 * inside the Archive and Education scenes.
 */
export function updateTheWorkTrack(input: TheWorkTrackInput): number {
  const {
    progress,
    reveal,
    settled = 0,
    ticks,
    tickTrack,
    playhead,
    playheadLabel,
    beats,
    stepPx,
  } = input;

  const p = clamp(progress);
  const rev = clamp(reveal);
  const n = beats.length;
  if (n === 0) return 0;

  const trackP = n <= 1 ? 0 : p;
  const rawCursor = trackP * Math.max(0, n - 1);
  const activeIdx = Math.max(0, Math.min(n - 1, Math.round(rawCursor)));
  // Reading hold around each entry; smoothly recenter when input stops.
  const whole = Math.floor(rawCursor);
  const fraction = rawCursor - whole;
  const t = clamp((fraction - 0.18) / 0.64);
  const eased = t * t * (3 - 2 * t);
  const cinematic = whole + eased;
  const cursor = cinematic + (activeIdx - cinematic) * settled;


  // Move tick track & playhead along the vertical spine
  if (tickTrack) {
    const shift = -(trackP * 18);
    tickTrack.style.transform = `translate3d(0, ${shift.toFixed(2)}%, 0)`;
  }

  if (playhead) {
    const topPct = 10 + trackP * 78;
    playhead.style.top = `${topPct.toFixed(2)}%`;
    playhead.style.opacity = rev >= 0.999 ? "1" : rev.toFixed(3);
  }

  if (playheadLabel) {
    const label = `${String(Math.round(trackP * 100)).padStart(2, "0")}%`;
    if (playheadLabel.textContent !== label) playheadLabel.textContent = label;
  }

  // Highlight ticks near the current playhead fraction with smooth Gaussian + harmonic response
  for (const t of ticks) {
    const dist = Math.abs(t.frac - trackP);
    const prox = clamp(1 - dist / 0.14);
    const wave =
      Math.exp(-Math.pow((t.frac - trackP) / 0.11, 2)) * 0.85 +
      Math.max(0, Math.cos((t.frac - trackP) * 18)) * 0.15 * prox;
    const baseLen = t.long ? 14 : 7;
    const len = baseLen + wave * (t.long ? 11 : 8);
    if (t.el.getAttribute("x2") !== len.toFixed(1)) t.el.setAttribute("x2", len.toFixed(1));
    t.el.style.opacity = (0.26 + prox * 0.74).toFixed(3);
  }

  // Position and style each beat relative to the cursor (crisp at rest)
  for (let i = 0; i < n; i++) {
    const el = beats[i];
    const delta = i - cursor;
    const absD = Math.abs(delta);
    const focusD = absD < 0.035 ? 0 : absD;
    const isActive = i === activeIdx;

    const y = delta * stepPx;
    const scale = clamp(1 - focusD * 0.045, 0.86, 1);
    const rawOp = (isActive ? clamp(1 - focusD * 0.35) : clamp(0.30 - focusD * 0.18)) * rev;
    const localFocus = isActive ? clamp(1 - focusD * 0.7) : 0;
    const chipT = clamp(localFocus * 1.15);
    const lineT = clamp(localFocus * 1.05);
    const bodyT = isActive ? clamp((localFocus - 0.1) / 0.9) : 0;

    el.classList.toggle("is-active", isActive);
    el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    el.style.opacity =
      rawOp >= 0.999 ? "1" : rawOp <= 0.001 ? "0" : rawOp.toFixed(4);
    el.style.pointerEvents = isActive && rev > 0.3 ? "auto" : "none";
    el.style.zIndex = isActive ? "2" : "1";
    el.style.setProperty("--work-chip-t", chipT.toFixed(4));
    el.style.setProperty("--work-line-t", lineT.toFixed(4));
    el.style.setProperty("--work-body-t", bodyT.toFixed(4));
  }

  return activeIdx;
}
