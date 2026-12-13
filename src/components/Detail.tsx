import { useEffect, useRef, useState } from "react";
import { projects } from "../data/projects";
import { name } from "../data/site";
import { Icon } from "./Icon";
import { Lines } from "./MotionText";

export default function Detail({ path }: { path: string }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [current, select] = useState(
    path.split("/")[2] === "radiohai" ? 1 : 0,
  );
  const slug = path.split("/")[2];
  const p = /^\/work\/[^/]+(?:\/(?:index\.html)?)?$/.test(path)
    ? projects.find((project) => project.slug === slug)
    : undefined;

  useEffect(() => {
    const label = p?.title || "Page not found";
    document.title = label + " | " + name;
  }, [p]);

  if (!p)
    return (
      <div className="detail wrap section">
        <p className="eyebrow">
          <i /> 404
        </p>
        <h1>Page not found.</h1>
        <a className="underlink" href="/">
          Return to {name}
        </a>
      </div>
    );

  const heading = p.title;

  const views =
    p.slug === "radiohai"
      ? [
          {
            image: "/work/radiohai-saloon.webp",
            alt: "The 90.4 dial above a warmly lit barbershop.",
            label: "90.4 · Saloon",
          },
          { image: p.image, alt: p.imageAlt, label: "98.6 · Truck" },
          {
            image: "/work/radiohai-ghazals.webp",
            alt: "The 104.8 dial above a gramophone and vinyl records.",
            label: "104.8 · Ghazals",
          },
        ]
      : [{ image: p.image, alt: p.imageAlt, label: "Overview" }];
  const view = views[current];

  return (
    <article className="detail wrap">
      <div className="detail-cinema" aria-hidden="true" style={{ "--detail-art": `url('${p.image}')` } as React.CSSProperties} />
      <a className="crumb" href="/#project-collection" onClick={(e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !document.referrer) return;
        const from = new URL(document.referrer);
        if (from.origin === location.origin && ["/", "/index.html"].includes(from.pathname) && history.length > 1) {
          e.preventDefault();
          history.back();
        }
      }}>
        ← Projects
      </a>
      <header className="detail-head">
        <p className="eyebrow">
          <i />
          {p.subtitle
            ? `${p.subtitle} / ${p.status}`
            : `${p.category} / ${p.status}`}
        </p>
        <h1>
          <Lines lines={[heading]} />
        </h1>
        <p className="detail-intro">{p.summary}</p>
        <div className="detail-links">
          {p.live && (
            <a
              href={p.live}
              className="solid"
              data-magnetic
            >
              Open project <Icon name="ne" size={16} />
            </a>
          )}
          <a
            className="underlink"
            href={p.repo}
            data-magnetic
          >
            View repository <Icon name="ne" size={15} />
          </a>
        </div>
      </header>
      <figure className="detail-figure" data-reveal>
        <button
          type="button"
          aria-label={"Enlarge " + p.title + " preview"}
          aria-haspopup="dialog"
          onClick={() => {
            if (dialog.current && !dialog.current.open) {
              dialog.current.showModal();
            }
          }}
        >
          <img fetchPriority="high" src={view.image} alt={view.alt} width="1280" height={p.slug === "breach" ? 672 : 800} />
        </button>
        <figcaption>{view.alt}</figcaption>
      </figure>
      {views.length > 1 && (
        <div className="detail-links" role="group" aria-label="Project views">
          {views.map((v, i) => (
            <button
              key={v.label}
              className="station"
              onClick={() => select(i)}
              aria-pressed={current === i}
            >
              {v.label}
            </button>
          ))}
        </div>
      )}
      <dialog
        className="lightbox"
        ref={dialog}
        aria-label={p.title + " enlarged preview"}
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <button
          autoFocus
          className="icon-btn"
          aria-label="Close enlarged preview"
          onClick={() => dialog.current?.close()}
        >
          <Icon name="close" />
        </button>
        <img src={view.image} alt={view.alt} loading="lazy" />
      </dialog>
      <div className="detail-body">
        <aside data-reveal>
          <p className="eyebrow">
            <i />
            Architecture stack
          </p>
          <p className="stack">{p.stack.join(" · ")}</p>
        </aside>
        <div className="prose">
          <section data-reveal>
            <h2>Problem &amp; inspiration</h2>
            <p>{p.problem}</p>
          </section>
          <section data-reveal>
            <h2>Engineering decisions</h2>
            {p.decisions.map((d) => (
              <p key={d}>{d}</p>
            ))}
          </section>
          <section data-reveal>
            <h2>System architecture</h2>
            <p>{p.architecture}</p>
          </section>
          <section data-reveal>
            <h2>Key capabilities</h2>
            <ul>
              {p.features.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
          </section>
          <section data-reveal>
            <h2>Technical challenges</h2>
            <p>{p.challenges}</p>
          </section>
          <section data-reveal>
            <h2>Verified outcome</h2>
            <p>{p.result}</p>
          </section>
        </div>
      </div>
    </article>
  );
}
