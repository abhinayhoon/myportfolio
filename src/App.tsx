import { useState } from "react";
import AchievementsSection from "./components/AchievementsSection";
import EducationSection from "./components/EducationSection";
import FieldNotes from "./components/FieldNotes";
import Hero from "./components/Hero";
import PrintLab from "./components/PrintLab";
import Works from "./components/Works";
import { Icon } from "./components/Icon";
import { Lines, StarMark, Words } from "./components/MotionText";
import { usePortfolioChoreography } from "./motion/choreography";
import { resume } from "./data/site";

export default function Home() {
  const [lab, setLab] = useState(false);
  const [colour, setColour] = useState(true);
  usePortfolioChoreography();
  return (
    <>
      <Hero />
      <Works />
      <section className="profile-story page-width" id="about">
        <span id="quote-section" className="alias" />
        <div className="profile-copy">
          <h2>
            <Lines
              lines={[
                "I build",
                <>
                  <em>systems.</em>
                </>,
              ]}
            />
          </h2>
          <p>
            <Words text="I’m Abhinay Pratap Singh, a computer science engineer at Graphic Era Hill University working across machine learning, software systems, and visual craft." />
          </p>
          <p>
            <Words text="I build from first principles, uniting algorithmic precision, resilient architecture, and cinema-grade interfaces to turn ambitious ideas into software that shifts expectations." />
          </p>
          <a className="flow-button" href={resume} download data-magnetic>
            Download résumé <Icon name="download" size={16} />
          </a>
        </div>
        <figure className="personal-print">
          <div className="print-aperture">
            <img
              className={colour ? "" : "silver"}
              src="/media/portrait-840.webp"
              srcSet="/media/portrait-480.webp 480w, /media/portrait-840.webp 840w, /media/portrait-1200.webp 1200w"
              sizes="(max-width: 760px) 90vw, 40vw"
              alt="Abhinay Pratap Singh"
              width="2018"
              height="1844"
              loading="lazy"
            />
          </div>
          <figcaption>
            <span>Visual storytelling</span>
            <button onClick={() => setColour(!colour)} aria-pressed={!colour}>
              Silver print <Icon name="lens" size={14} />
            </button>
          </figcaption>
        </figure>
      </section>
      <EducationSection />
      <AchievementsSection />
      <section className="optical" id="beyond">
        <div className="section-intro">
          <h2>
            <Lines
              lines={[
                <>
                  In the <em>darkroom.</em>
                </>,
              ]}
            />
          </h2>
          <p>
            <Words text="One portrait, translated into dots. Change the spacing, angle, and tone to pull a different print from the same photograph." />
          </p>
        </div>
        <div id="lab" className="lab optical-lab">
          <StarMark className="lab-star lab-star-tl" />
          <StarMark className="lab-star lab-star-br" />
          {lab ? (
            <PrintLab onClose={() => {
              setLab(false);
              requestAnimationFrame(() => document.querySelector<HTMLButtonElement>(".lab-cover")?.focus({ preventScroll: true }));
            }} />
          ) : (
            <button
              type="button"
              className="lab-cover"
              onClick={() => setLab(true)}
              aria-label="Open the print study"
            >
              <img
                src="/media/halftone.webp"
                width="640"
                height="432"
                loading="lazy"
                alt="A halftone print of Abhinay’s portrait"
              />
              <img
                className="print-original"
                src="/media/portrait-840.webp"
                width="640"
                height="432"
                alt=""
                loading="lazy"
              />
              <span>
                Open the print study <b aria-hidden="true">+</b>
              </span>
            </button>
          )}
        </div>
        <a className="photo-link" href="https://www.instagram.com/kalakaarhai/">
          Photography on Instagram <Icon name="ne" size={14} />
        </a>
      </section>
      <FieldNotes />
      <div className="pear-runway" aria-hidden="true" />
    </>
  );
}
