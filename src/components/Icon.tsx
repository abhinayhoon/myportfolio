type Glyph =
  | "ne"
  | "down"
  | "right"
  | "search"
  | "close"
  | "lens"
  | "sun"
  | "moon"
  | "menu"
  | "copy"
  | "download"
  | "check"
  | "up"
  | "file"
  | "book"
  | "github"
  | "linkedin"
  | "instagram"
  | "leetcode";

const strokes: Record<Glyph, string> = {
  ne: "M5 17 17 5M5 5h12v12",
  down: "M12 3v17m-7-7 7 7 7-7",
  right: "M3 12h17m-7-7 7 7-7 7",
  search: "M20 20l-5-5M17 10.5a6.5 6.5 0 1 1-13 0 6.5 6.5 0 1 1 13 0",
  close: "m5 5 14 14M19 5 5 19",
  lens: "M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6",
  sun: "M12 2v2m0 16v2M2 12h2m16 0h2M5 5l2 2m10 10 2 2M19 5l-2 2M7 17l-2 2M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0",
  moon: "M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z",
  menu: "M3 7h18M3 16h18",
  copy: "M8 8h12v13H8zM4 16H3V3h12v1",
  download: "M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5",
  check: "m5 12 4 4L19 6",
  up: "M12 20V4m-7 7 7-7 7 7",
  file: "M6 3h8l4 4v14H6zM14 3v5h5M9 13h6m-6 4h6",
  book: "M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22zm0 0V22m0-16h12",
  github:
    "M12 .5C5.65 .5.5 5.65.5 12c0 5.1 3.3 9.4 7.9 10.9.6.1.8-.3.8-.6v-2.1c-3.2.7-3.9-1.4-3.9-1.4-.5-1.3-1.3-1.6-1.3-1.6-1-.7.1-.7.1-.7 1.1.1 1.7 1.2 1.7 1.2 1 .1.8 2.2 3.6 1.6.1-.7.4-1.2.7-1.5-2.6-.3-5.3-1.3-5.3-5.8 0-1.3.5-2.4 1.2-3.2-.1-.3-.5-1.5.1-3.1 0 0 1-.3 3.3 1.2.9-.3 1.8-.4 2.7-.4.9 0 1.8.1 2.7.4 2.3-1.5 3.3-1.2 3.3-1.2.6 1.6.2 2.8.1 3.1.8.9 1.2 1.9 1.2 3.2 0 4.5-2.7 5.5-5.3 5.8.4.3.8 1 .8 2v3c0 .3.2.7.8.6 4.6-1.5 7.9-5.8 7.9-10.9C23.5 5.65 18.35.5 12 .5Z",
  linkedin:
    "M4 4h16v16H4zm4 6v7m0-11v.1m4 10.9v-7m0 3a3 3 0 0 1 6 0v4",
  instagram:
    "M7 3.5h10A3.5 3.5 0 0 1 20.5 7v10a3.5 3.5 0 0 1-3.5 3.5H7A3.5 3.5 0 0 1 3.5 17V7A3.5 3.5 0 0 1 7 3.5ZM12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Zm5.4-1.4h.01",
  leetcode: "M10 5 4 11l6 6m4-12 6 6-6 6m-3 5 2-22",
};

export function Icon({ name, size = 18 }: { name: Glyph; size?: number }) {
  const isSolid = name === "github";
  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={isSolid ? "currentColor" : "none"}
      stroke={isSolid ? "none" : "currentColor"}
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={strokes[name]} />
    </svg>
  );
}
