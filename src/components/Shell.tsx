import { useEffect, useRef, useState, type ReactNode } from "react";
import { email, name, profiles, resume } from "../data/site";
import { Icon } from "./Icon";
import { Lines, StarMark } from "./MotionText";
import { visitChapter } from "../motion/navigation";
import Palette from "./Palette";

function profileIcon(label: string) {
  switch (label) {
    case "GitHub":
      return "github";
    case "LinkedIn":
      return "linkedin";
    case "Instagram":
      return "instagram";
    case "LeetCode":
      return "leetcode";
    default:
      throw new Error(`Missing contact icon for profile: ${label}`);
  }
}

export default function Shell({
  children,
  routeKey = "",
}: {
  children: ReactNode;
  routeKey?: string;
}) {
  const isHomeRoute = routeKey === "/" || routeKey === "/index.html";
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const cokeWrapRef = useRef<HTMLDivElement>(null);
  const chapters = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const dismiss = () => {
    setMenu(false);
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  };
  useEffect(() => {
    if (!qrOpen) return;
    const onPointerDown = (e: PointerEvent) => {
      if (!cokeWrapRef.current?.contains(e.target as Node)) {
        setQrOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setQrOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [qrOpen]);
  useEffect(() => {
    if (!menu) return;
    const dialog = chapters.current;
    if (!dialog) return;
    if (!dialog.open) dialog.showModal();
    return () => {
      if (dialog.open) dialog.close();
    };
  }, [menu]);
  const [copied, setCopied] = useState("");
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(""), 2200);
    return () => window.clearTimeout(timer);
  }, [copied]);
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(email);
      setCopied("Copied");
    } catch {
      const address = document.getElementById("contact-address");
      const selection = window.getSelection();
      if (!address || !selection) {
        setCopied("Copy unavailable");
        return;
      }
      const range = document.createRange();
      range.selectNodeContents(address);
      selection.removeAllRanges();
      selection.addRange(range);
      setCopied("Address selected");
    }
  };
  useEffect(() => {
    if (!isHomeRoute) return;
    const key = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setMenu(false);
        setOpen((v) => !v);
      }
    };
    addEventListener("keydown", key);
    return () => removeEventListener("keydown", key);
  }, [isHomeRoute]);

  const handleAnchor = (
    e: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    const isHome =
      location.pathname === "/" || location.pathname === "/index.html";
    const hash = href.startsWith("/#")
      ? href.slice(1)
      : href.startsWith("#")
        ? href
        : "";
    if (!hash || !isHome || e.metaKey || e.ctrlKey || e.altKey || e.shiftKey) return;
    if (visitChapter(hash.slice(1))) e.preventDefault();
  };

  return (
    <>
      <a className="skip" href="#main" onClick={e => handleAnchor(e, "#main")}>
        Skip to content
      </a>
      <header className="atlas-nav">
        <a href="/" onClick={e => handleAnchor(e, "#hero")} className="atlas-mark" aria-label={"a . " + name + " home"}>
          a<span>.</span>
        </a>
        {isHomeRoute && (
          <>
            <button
              ref={trigger}
              className="atlas-menu"
              onClick={() => setMenu(true)}
              aria-label="Open chapter menu" aria-controls={menu ? "chapters" : undefined}
              aria-haspopup="dialog"
              aria-expanded={menu}
            >
              <i />
              <i />
              <i />
              <i />
            </button>
            <a
              className="ink-button atlas-contact"
              href={"mailto:" + email}
            >
              Contact <Icon name="right" size={13} />
            </a>
            <div className="pear-hud" aria-hidden="true">
              <span className="pear-hud-label">Thought Into Form</span>
              <span className="pear-hud-pct">00%</span>
            </div>
            <div className="pear-hud-rail" aria-hidden="true">
              <i />
              <i />
              <i />
              <i />
              <span className="pear-hud-cursor" />
            </div>
          </>
        )}
      </header>
      {isHomeRoute && (
        <div className="pear-frame" aria-hidden="true">
          <i />
          <i />
        </div>
      )}
      <main id="main" tabIndex={-1}>
        {children}
      </main>
      {isHomeRoute && (
        <footer className="contact" id="contact">
          <div className="contact-finale">
            <div className="contact-invite">
              <span className="contact-backdrop" aria-hidden="true" />
              <StarMark className="contact-star contact-star-tl" />
              <StarMark className="contact-star contact-star-br" />
              <h2>
                <Lines lines={["Let’s build", "something."]} />
              </h2>
              <p>
                Available for internships and collaborations.
              </p>
              <div
                ref={cokeWrapRef}
                className={"coke-wrap" + (qrOpen ? " is-open" : "")}
                onMouseLeave={() => setQrOpen(false)}
              >
                <a
                  className="flow-button"
                  href="upi://pay?pa=abhinayhai@fam"
                  data-magnetic
                  aria-expanded={qrOpen}
                  onMouseEnter={() => {
                    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
                      setQrOpen(true);
                    }
                  }}
                  onClick={(e) => {
                    if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
                      e.preventDefault();
                      setQrOpen(true);
                    }
                  }}
                >
                  Buy me a diet coke.
                </a>
                <div
                  className="coke-qr-card"
                  role="dialog"
                  aria-label="Scan UPI QR code"
                  aria-hidden={!qrOpen}
                >
                  <img
                    src="/media/upi-qr.jpg"
                    alt="UPI QR code for abhinayhai@fam"
                    width="434"
                    height="412"
                    loading="lazy"
                  />
                  <span>Scan with any UPI app</span>
                  <small>abhinayhai@fam</small>
                </div>
              </div>
            </div>
            <div className="contact-lower page-width">
              <div className="contact-identity">
                <a href="/" className="signature">
                  Abhinay.
                </a>
                <p>
                  Computer Science
                  <span aria-hidden="true"> · </span>AI/ML
                </p>
              </div>
              <div className="contact-mail">
                <span className="contact-overline">Direct line</span>
                <div className="contact-email-row">
                  <a
                    id="contact-address"
                    className="contact-address"
                    href={"mailto:" + email}
                  >
                    {email}
                  </a>
                  <button
                    className="contact-icon-button"
                    type="button"
                    aria-label={copied || "Copy email address"}
                    data-tooltip={copied || "Copy email"}
                    onClick={copyEmail}
                  >
                    <Icon name={copied === "Copied" ? "check" : "copy"} size={17} />
                  </button>
                </div>
              </div>
              <nav
                className="contact-network"
                aria-label="Social profiles and portfolio links"
              >
                <span className="contact-overline">Elsewhere</span>
                <div className="contact-icon-row">
                  {profiles.map(([label, url]) => (
                    <a
                      className="contact-icon-link"
                      href={url}
                      key={label}
                      aria-label={label}
                      data-tooltip={label}
                    >
                      <Icon name={profileIcon(label)} size={18} />
                    </a>
                  ))}
                </div>
                <span className="contact-icon-divider" aria-hidden="true" />
                <div className="contact-icon-row">
                  <a
                    className="contact-icon-link"
                    href={resume}
                    download
                    aria-label="Download résumé"
                    data-tooltip="Résumé"
                  >
                    <Icon name="download" size={18} />
                  </a>
                  <a
                    className="contact-icon-link"
                    href="/#skills"
                    onClick={(e) => handleAnchor(e, "/#skills")}
                    aria-label="Technical toolkit"
                    data-tooltip="Toolkit"
                  >
                    <Icon name="lens" size={18} />
                  </a>
                </div>
              </nav>
            </div>
            <div className="contact-end page-width">
              <span>© 2026 {name}</span>
              <a
                href="#hero"
                onClick={(e) => handleAnchor(e, "#hero")}
              >
                Back to top <Icon name="up" size={14} />
              </a>
            </div>
          </div>
        </footer>
      )}
      {isHomeRoute && menu && (
        <dialog
          ref={chapters} id="chapters"
          className="atlas-dialog"
          aria-label="Portfolio chapters"
          onCancel={dismiss}
        >
          <button
            className="chapter-close"
            onClick={dismiss}
            aria-label="Close chapter menu"
          >
            <Icon name="close" size={18} />
          </button>
          <nav>
            {[
              ["hero", "Introduction"],
              ["project-collection", "Projects"],
              ["about", "About"],
              ["experience", "Experience"],
              ["achievements", "Achievements"],
              ["beyond", "Photography"],
              ["skills", "Skills"],
              ["contact", "Contact"],
            ].map(([id, title], i) => (
              <a
                key={id}
                href={"/#" + id}
                style={{ "--chapter-order": i } as React.CSSProperties}
                onClick={(e) => {
                  setMenu(false);
                  handleAnchor(e, "/#" + id);
                }}
              >
                <small>Ch. {i + 1}</small>
                {title}
              </a>
            ))}
          </nav>
          <button
            className="chapter-search"
            onClick={() => {
              setMenu(false);
              setOpen(true);
            }}
          >
            Search portfolio <Icon name="search" size={13} />
          </button>
        </dialog>
      )}
      {isHomeRoute && open && <Palette close={dismiss} />}
    </>
  );
}
