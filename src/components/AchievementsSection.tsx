import { Suspense, useRef, useState } from "react";
import {
  msAchievements,
  msLearnProfile,
  oracleCredential,
} from "../data/achievements";
import { Icon } from "./Icon";
import { Lines, StarMark } from "./MotionText";

type FilterTab = "All" | "Trophy" | "Badge";

export default function AchievementsSection() {
  const [filter, setFilter] = useState<FilterTab>("All");
  const certDialog = useRef<HTMLDialogElement>(null);

  const visibleItems =
    filter === "All"
      ? msAchievements
      : msAchievements.filter((item) => item.kind === filter);

  return (
    <section
      className="achievements-stage page-width"
      id="achievements"
      aria-label="Credentials and Achievements"
    >
      <div className="ach-shell">
        <div className="ach-left">
          <div className="ach-head">
            <h2>
              <Lines
                lines={[
                  "Credentials &",
                  <>
                    <em>achievements.</em>
                  </>,
                ]}
              />
            </h2>
            <p className="ach-sub">
              Verified certifications, learning path trophies, and technical
              badges across Oracle AI Agent Studio, Azure AI, and GitHub.
            </p>
          </div>

          <article className="ach-oracle-card" data-reveal="">
            <StarMark className="ach-star ach-star-tl" />
            <StarMark className="ach-star ach-star-br" />
            <div className="ach-oracle-top">
              <div className="ach-oracle-badge-wrap">
                <img
                  src={oracleCredential.badgeImage}
                  alt="Oracle Certified Foundations Associate badge"
                  width="120"
                  height="60"
                  loading="lazy"
                />
              </div>
              <div className="ach-oracle-copy">
                <span className="ach-kicker">
                  {oracleCredential.issuer} · {oracleCredential.issuedOn}
                </span>
                <h3>{oracleCredential.title}</h3>
                <p>{oracleCredential.subtitle}</p>
                <span className="ach-cred-id">
                  ID: {oracleCredential.credentialId}
                </span>
              </div>
            </div>
            <div className="ach-oracle-actions">
              <button
                type="button"
                className="ach-cert-thumb"
                onClick={() => {
                  if (certDialog.current && !certDialog.current.open) {
                    certDialog.current.showModal();
                  }
                }}
                aria-label="Inspect certificate for Oracle Certified Foundations Associate"
                aria-haspopup="dialog"
              >
                <img
                  src="/media/oracle-preview.webp"
                  alt="Oracle Certified Foundations Associate Certificate of Recognition"
                  width="1200"
                  height="927"
                  loading="lazy"
                />
                <span>Inspect certificate</span>
              </button>
              <a
                className="ach-pdf-link"
                href={oracleCredential.certificatePdf}
                target="_blank"
                rel="noopener noreferrer"
              >
                Certificate PDF <Icon name="ne" size={13} />
              </a>
            </div>
          </article>
        </div>

        <div className="ach-right">
          <div className="ach-toolbar">
            <div className="ach-ms-meta">
              <span className="ach-kicker">Microsoft Learn</span>
              <strong>
                Level {msLearnProfile.level} ·{" "}
                {msLearnProfile.totalXp.toLocaleString()} XP
              </strong>
              <small>
                {msLearnProfile.trophiesCount} Trophies ·{" "}
                {msLearnProfile.badgesCount} Badges
              </small>
            </div>
            <div
              className="case-tabs ach-tabs"
              role="group"
              aria-label="Filter Microsoft Learn achievements"
            >
              {(
                [
                  ["All", `All (${msAchievements.length})`],
                  ["Trophy", `Trophies (${msLearnProfile.trophiesCount})`],
                  ["Badge", `Badges (${msLearnProfile.badgesCount})`],
                ] as const
              ).map(([tab, label]) => (
                <button
                  key={tab}
                  type="button"
                  aria-pressed={filter === tab}
                  onClick={() => setFilter(tab)}
                >
                  {label}
                </button>
              ))}
            </div>
            <a
              className="ach-profile-link"
              href={msLearnProfile.url}
              target="_blank"
              rel="noopener noreferrer"
            >
              Verify profile <Icon name="ne" size={13} />
            </a>
          </div>

          <div className="ach-grid">
            <Suspense fallback={null}>
            {visibleItems.map((item) => (
              <a
                key={item.id}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className={
                  "ach-item" + (item.kind === "Trophy" ? " is-trophy" : "")
                }
              >
                <div className="ach-item-icon">
                  <img src={item.image} alt="" width="40" height="40" loading="lazy" />
                </div>
                <div className="ach-item-body">
                  <span className="ach-item-kind">
                    {item.kind} · {item.grantedOn}
                  </span>
                  <h4>{item.title}</h4>
                </div>
                <Icon name="ne" size={13} />
              </a>
            ))}
            </Suspense>
          </div>
        </div>
      </div>

      <dialog
        ref={certDialog}
        className="lightbox"
        aria-label="Oracle Certified Foundations Associate Certificate"
        onClick={(e) => {
          if (e.target === certDialog.current) certDialog.current.close();
        }}
      >
        <button
          autoFocus
          className="icon-btn"
          aria-label="Close certificate preview"
          onClick={() => certDialog.current?.close()}
        >
          <Icon name="close" />
        </button>
        <img
          src={oracleCredential.certificateImage}
          alt="Oracle Certified Foundations Associate Certificate of Recognition"
          loading="lazy"
        />
      </dialog>
    </section>
  );
}
