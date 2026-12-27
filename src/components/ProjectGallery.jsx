import { useLayoutEffect, useRef, useState } from "react";
import { FaGithub } from "react-icons/fa";
import { GoArrowUpRight, GoX } from "react-icons/go";
import ElectricBorder from "./ElectricBorder/ElectricBorder";
import SpotlightCard from "./SpotlightCard/SpotlightCard";
import { pausePageScroll } from "../useCinematics";
import "./ProjectGallery.css";

function Preview({ project, large = false }) {
  const [missing, setMissing] = useState(false);
  if (project.samples) return (
    <span className="verification" role="table" aria-label="Output verification">
      <strong aria-hidden="true">Output verification</strong>
      <span role="row">
        {["Sample", "Before", "After", "Result"].map(label => <span key={label} role="columnheader">{label}</span>)}
      </span>
      {project.samples.map(([sample, before, after]) => (
        <span key={sample} role="row">
          <span role="rowheader">{sample}</span>
          <span role="cell">{before}</span><span role="cell">{after}</span>
          <b role="cell">{before === after ? "PASS" : "FAIL"}</b>
        </span>
      ))}
    </span>
  );
  if (missing) return <span className="exhibit__fallback">{project.alt}</span>;
  return (
    <img src={project.preview} alt={large ? project.alt : ""} width="960" height="540"
      loading={large ? "eager" : "lazy"} decoding="async" onError={() => setMissing(true)} />
  );
}

export default function ProjectGallery({ projects, apricot, periwinkle }) {
  const [selected, setSelected] = useState(null);
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  const trigger = useRef(null);
  const active = focused || hovered;
  const glow = { color: apricot, borderRadius: 18, thickness: 1, glow: 0.3, intensity: 0.55, chaos: 0.35, speed: 0.7, intro: false };

  useLayoutEffect(() => {
    if (!selected) return;
    const dialog = dialogRef.current;
    const resume = pausePageScroll();
    dialog.showModal();
    closeRef.current.focus({ preventScroll: true });
    return () => {
      dialog.close();
      resume();
      trigger.current?.focus({ preventScroll: true });
    };
  }, [selected]);

  return (
    <>
      <div className="gallery">
        {projects.map(project => (
          <SpotlightCard key={project.id} style={{ gridArea: project.id }}
            className={`exhibit exhibit--${project.id}`} spotlightColor={periwinkle} intensity={0.22}
            data-lit={active === project.id || undefined}>
            <button type="button" className="exhibit__open" aria-haspopup="dialog"
              onPointerEnter={e => {
                if (e.pointerType === "mouse") {
                  setFocused(null);
                  setHovered(project.id);
                }
              }}
              onPointerLeave={() => setHovered(null)}
              onFocus={e => { if (e.target.matches(":focus-visible")) setFocused(project.id); }}
              onBlur={() => setFocused(null)}
              onClick={e => {
                trigger.current = e.currentTarget;
                setSelected(project);
              }}>
              <span className="exhibit__art" aria-hidden="true"><Preview project={project} /></span>
              <span className="exhibit__label">
                <span className="exhibit__title">{project.title}</span>
                <GoArrowUpRight aria-hidden="true" />
                <span className="exhibit__caption">{project.caption}</span>
                {project.demo?.teaser && <span className="exhibit__more">{project.demo.teaser} →</span>}
              </span>
            </button>
          </SpotlightCard>
        ))}
        {/* Share one canvas across the grid without remounting the focused button. */}
        {!selected && <ElectricBorder {...glow} className="gallery__glow"
          style={{ gridArea: active, display: active ? "block" : "none" }} />}
      </div>

      <dialog className="project-dialog" ref={dialogRef} aria-labelledby="project-title" data-lenis-prevent
        onClose={() => setSelected(null)}
        onClick={e => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
        {selected && (
          <ElectricBorder {...glow}>
            <div className="project-dialog__body">
              <header>
                <h3 id="project-title">{selected.title}</h3>
                <button ref={closeRef} type="button" aria-label="Close project" onClick={() => dialogRef.current.close()}>
                  <GoX aria-hidden="true" />
                </button>
              </header>
              <div className="project-dialog__content">
                <figure>
                  <Preview project={selected} large />
                  {selected.credit && <figcaption>{selected.credit}</figcaption>}
                  {selected.report && <figcaption>Samples from the <a href={selected.report} target="_blank" rel="noreferrer">verification report</a>.</figcaption>}
                  {selected.id === "borough" && <figcaption>Map data © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap contributors</a>.</figcaption>}
                </figure>
                <div className="project-dialog__notes">
                  <dl>
                    <dt>Problem</dt><dd>{selected.problem}</dd>
                    <dt>Approach</dt><dd>{selected.approach}</dd>
                    <dt>Outcome</dt><dd>{selected.outcome}</dd>
                  </dl>
                  <ul className="tags">
                    {selected.tech.map(tech => <li key={tech}>{tech}</li>)}
                  </ul>
                  <div className="project-dialog__links">
                    <a className="btn" href={selected.link} target="_blank" rel="noreferrer">
                      <FaGithub aria-hidden="true" /> View on GitHub
                    </a>
                    {selected.demo && <a className="btn btn--ghost" href={selected.demo.href} target="_blank" rel="noreferrer">
                      {selected.demo.label} <GoArrowUpRight aria-hidden="true" />
                    </a>}
                  </div>
                </div>
              </div>
            </div>
          </ElectricBorder>
        )}
      </dialog>
    </>
  );
}
