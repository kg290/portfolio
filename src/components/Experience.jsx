import { useState } from "react";
import { LuChevronDown } from "react-icons/lu";
import "./Experience.css";

const entries = [
  {
    id: "syngenta",
    name: "Syngenta",
    dates: "Apr 2026 – Present",
    role: "Software Development Intern",
    location: "Pune, Maharashtra",
    details: (
      <p>
        I built a documentation tool for SAP Cloud Integration. It reads the flow definitions,
        mappings and scripts in a package and puts them in one Word document so engineers can
        follow a message from sender to receiver.
      </p>
    ),
  },
  {
    id: "ml-school",
    name: "Amazon ML School",
    dates: "Jul 1 – Aug 1, 2026",
    role: "Participant",
    details: (
      <p>
        I spent July studying machine learning with Amazon scientists. The eight live modules
        covered supervised and unsupervised learning, deep neural networks, reinforcement
        learning and generative AI.
      </p>
    ),
  },
  {
    id: "open-source",
    name: "Open source",
    dates: "Sep 2026 – Present",
    role: "Rust & C++ Contributor",
    location: "Remote",
    details: (
      <>
        <p>
          In kornia-rs, an old end-of-stream message could stop playback just after a seek.
          I <a href="https://github.com/kornia/kornia-rs/pull/1352" target="_blank" rel="noreferrer">fixed the race</a> and wrote a test that reproduces it.
        </p>
        <p>
          In OpenMS, I <a href="https://github.com/OpenMS/OpenMS/pull/10679" target="_blank" rel="noreferrer">fixed a reader bug</a> that dropped
          spectrum peaks when skipping chromatograms in mzML files.
        </p>
        <p>I also improved frame size diagnostics in OpenCV and made full color names easier to copy in OpenSCAD.</p>
      </>
    ),
  },
];

export default function Experience() {
  const [active, setActive] = useState(entries[0].id);

  return (
    <section id="experience" className="section experience panel" aria-labelledby="experience-title">
      <div className="container">
        <h2 id="experience-title">Experience</h2>
        <ol className="experience__list">
          {entries.map(({ id, name, role, dates, location, details }) => {
            const open = active === id;
            return (
              <li key={id}>
                <h3>
                  <button
                    type="button"
                    className="experience__summary"
                    id={`role-${id}`}
                    aria-expanded={open}
                    aria-controls={`details-${id}`}
                    onClick={() => setActive(open ? null : id)}
                  >
                    <span className="experience__dates">{dates}</span>
                    <span className="experience__name">{name}</span>
                    <span className="experience__role">{role}{location && <span> {location}</span>}</span>
                    <LuChevronDown className="experience__toggle" aria-hidden="true" />
                  </button>
                </h3>
                <div
                  className="experience__details"
                  role="region"
                  id={`details-${id}`}
                  aria-labelledby={`role-${id}`}
                  inert={!open}
                >
                  <div>{details}</div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
