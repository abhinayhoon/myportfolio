import type { ReactNode } from "react";

export function Lines({
  lines,
  className = "",
  stagger = 0.14,
}: {
  lines: ReactNode[];
  className?: string;
  stagger?: number;
}) {
  return (
    <span className={"line-group " + className} data-lines="">
      {lines.map((line, i) => (
        <span
          className="ln"
          key={i}
          style={{ "--li": i, "--stagger": stagger } as React.CSSProperties}
        >
          <span className="ln-i">{line}</span>
        </span>
      ))}
    </span>
  );
}

export function Words({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const tokens = text.split(" ");
  return (
    <span
      className={"word-group " + className}
      data-words=""
      style={{ "--wc": tokens.length } as React.CSSProperties}
    >
      {tokens.map((word, i) => (
        <span
          key={i}
          className="wd"
          style={{ "--wi": i } as React.CSSProperties}
        >
          {word}
          {i < tokens.length - 1 ? " " : ""}
        </span>
      ))}
    </span>
  );
}

export function StarMark({ className = "" }: { className?: string }) {
  return (
    <span className={"star-mark " + className} aria-hidden="true">
      <svg viewBox="0 0 24 24">
        <path d="M12 0Q13.1 10.9 24 12Q13.1 13.1 12 24Q10.9 13.1 0 12Q10.9 10.9 12 0Z" />
      </svg>
    </span>
  );
}
