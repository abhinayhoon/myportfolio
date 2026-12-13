import { useEffect, useRef, useState } from "react";
import { email, profiles, resume, sections } from "../data/site";
import { projects } from "../data/projects";
import { visitChapter } from "../motion/navigation";
import { Icon } from "./Icon";

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

function score(text: string, needle: string) {
  if (!needle) return 200;
  text = normalize(text);
  if (text.includes(needle)) return 200 - text.indexOf(needle);
  let at = -1,
    gap = 0;
  for (const letter of needle) {
    const next = text.indexOf(letter, at + 1);
    if (next < 0) return -1;
    gap += next - at - 1;
    at = next;
  }
  return 100 - Math.min(99, gap);
}

export default function Palette({
  close,
}: {
  close: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState(""),
    [selected, select] = useState(0);

  const commands: [string, string, string][] = [
    ...sections.map(([id, label]): [string, string, string] => [
      label,
      "Section",
      "/#" + id,
    ]),
    ...projects.map((p): [string, string, string] => [
      p.title,
      "Case study · " + p.category,
      "/work/" + p.slug + "/",
    ]),
    ["Download résumé", "PDF", resume],
    ["Send email", "Contact", "mailto:" + email],
    ...profiles.map(([label, href]): [string, string, string] => [
      label,
      "Profile",
      href,
    ]),
  ];

  const matches = commands
    .map((item) => ({
      item,
      rank: score(item[0] + " " + item[1], normalize(query.trim())),
    }))
    .filter((m) => m.rank >= 0)
    .sort((a, b) => b.rank - a.rank);

  useEffect(() => {
    const el = dialog.current;
    if (!el) return;
    if (!el.open) el.showModal();
    input.current?.focus();
    return () => {
      if (el.open) el.close();
    };
  }, []);

  useEffect(() => {
    dialog.current
      ?.querySelector('[aria-selected="true"]')
      ?.scrollIntoView({ block: "nearest" });
  }, [selected, query]);

  function choose(link: string) {
    if (link === resume) {
      close();
      const a = document.createElement("a");
      a.href = link;
      a.download = "";
      a.click();
      return;
    }
    if (
      link.startsWith("/#") &&
      (location.pathname === "/" || location.pathname === "/index.html")
    ) {
      close();
      const id = link.slice(2);
      if (visitChapter(id)) return;
    }
    close();
    setTimeout(() => location.assign(link), 35);
  }

  return (
    <dialog
      className="palette"
      ref={dialog}
      aria-labelledby="palette-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === dialog.current) close();
      }}
    >
      <div className="palette-inner">
        <div className="palette-head">
          <h2 id="palette-title">Quick Index</h2>
          <button className="icon-btn" aria-label="Close index" onClick={close}>
            <Icon name="close" />
          </button>
        </div>
        <div className="palette-query">
          <Icon name="search" />
          <input
            ref={input}
            value={query}
            role="combobox"
            aria-label="Search portfolio"
            aria-controls="command-results"
            aria-expanded="true"
            aria-autocomplete="list"
            aria-activedescendant={
              matches.length ? "cmd-" + selected : undefined
            }
            placeholder="Jump to a project, résumé, or section…"
            onChange={(e) => {
              setQuery(e.target.value);
              select(0);
            }}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                e.preventDefault();
                close();
                return;
              }
              if (!matches.length) return;
              if (e.key === "ArrowDown" || e.key === "ArrowUp") {
                e.preventDefault();
                select(
                  (selected +
                    (e.key === "ArrowDown" ? 1 : -1) +
                    matches.length) %
                    matches.length,
                );
              }
              if (e.key === "Enter") {
                e.preventDefault();
                choose(matches[selected].item[2]);
              }
            }}
          />
        </div>
        <ul role="listbox" id="command-results" aria-label="Results">
          {matches.map(({ item: [label, type, link] }, i) => (
            <li
              key={link}
              id={"cmd-" + i}
              role="option"
              aria-selected={selected === i}
              onMouseEnter={() => select(i)}
              onClick={() => choose(link)}
            >
              <span>{label}</span>
              <small>{type}</small>
            </li>
          ))}
        </ul>
        {!matches.length && (
          <p role="status">No matches. Try “breach”, “résumé” or “contact”.</p>
        )}
        <div className="palette-help">
          ↑ ↓ Navigate <span>Enter to open · Esc to close</span>
        </div>
      </div>
    </dialog>
  );
}
