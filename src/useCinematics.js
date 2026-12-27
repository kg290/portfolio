import { useEffect } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

gsap.registerPlugin(ScrollTrigger);

const MOTION = "(prefers-reduced-motion: no-preference)";
// Pointer effects need a real pointer.
const POINTER = `(hover: hover) and (pointer: fine) and ${MOTION}`;

// shortcut: guesses a slow machine from core count and memory, which misses a weak GPU behind many cores; measure frame time if that shows up.
const LITE = navigator.hardwareConcurrency <= 4 || navigator.deviceMemory <= 4;

let lenis = null;

export function pausePageScroll() {
  const root = document.documentElement;
  const previous = root.style.overflow;
  const running = lenis && !lenis.isStopped ? lenis : null;
  running?.stop();
  root.style.overflow = "hidden";
  return () => {
    root.style.overflow = previous;
    if (running === lenis) running?.start();
  };
}

// Splits a heading into words and characters. Screen readers keep the whole line.
function splitChars(el) {
  const text = el.textContent;
  el.setAttribute("aria-label", text);
  el.textContent = "";
  const chars = [];
  text.split(" ").forEach((word, i, all) => {
    const w = document.createElement("span");
    w.className = "word";
    w.setAttribute("aria-hidden", "true");
    for (const ch of word) {
      const c = document.createElement("span");
      c.className = "ch";
      c.textContent = ch;
      w.append(c);
      chars.push(c);
    }
    el.append(w);
    if (i < all.length - 1) el.append(" ");
  });
  return { chars, restore: () => { el.textContent = text; el.removeAttribute("aria-label"); } };
}

function buildScroll() {
  const undo = [];

  gsap.fromTo(
    ".nav__progress",
    { scaleX: 0 },
    { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: true } },
  );

  // The scene: every chapter has its own painting. As the chapter's top crosses the screen the next painting
  // comes up as a line drawing over the last, then its colour opens from the centre.
  const shots = gsap.utils.toArray(".scene__shot");
  gsap.fromTo(shots, { scale: 1.04 }, { scale: 1.32, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.8 } });
  // The sun over the harbour blooms as the page leaves the hero.
  gsap.fromTo(".scene__sun", { scale: 0.35, opacity: 0.2 }, { scale: 1.5, opacity: 1, ease: "none", scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom 40%", scrub: true } });
  // Only the shot on screen and the one coming in are drawn: a shot still closed, or fully covered by the next, is hidden.
  const open = shots.map(() => 0);
  const cull = () =>
    shots.forEach((shot, i) => {
      shot.style.visibility = (i > 0 && open[i] === 0) || open[i + 1] === 1 ? "hidden" : "";
    });
  const sun = document.querySelector(".scene__sun");
  undo.push(() => { sun.style.visibility = ""; });
  undo.push(() => shots.forEach((shot) => { shot.style.visibility = ""; shot.classList.remove("is-open"); }));
  // Each chapter painting names the section that opens it, so a painting and its trigger cannot drift apart.
  shots.slice(1).forEach((shot, i) => {
    const tl = gsap
      .timeline({
        defaults: { ease: "none" },
        scrollTrigger: { trigger: shot.dataset.chapter, start: "top bottom", end: "top 10%", scrub: 0.6 },
        onUpdate() {
          open[i + 1] = this.progress();
          shot.classList.toggle("is-open", open[i + 1] === 1);
          if (!i) sun.style.visibility = open[1] === 1 ? "hidden" : "";
          cull();
        },
      })
      .fromTo(shot, { opacity: 0 }, { opacity: 1, duration: LITE ? 1 : 0.4 });
    if (!LITE) tl.fromTo(shot.querySelector(".scene__color"), { "--r": "-35%" }, { "--r": "105%", duration: 0.7 }, 0.3);
  });
  cull();

  // The nav lights the link of the chapter on screen.
  gsap.utils.toArray(".nav__links a").forEach((link) => {
    undo.push(() => link.removeAttribute("aria-current"));
    ScrollTrigger.create({
      trigger: link.getAttribute("href"),
      start: "top 50%",
      end: "bottom 50%",
      onToggle: (self) => (self.isActive ? link.setAttribute("aria-current", "true") : link.removeAttribute("aria-current")),
    });
  });

  // The nav steps aside on the way down and returns on the way up.
  const nav = document.querySelector(".nav");
  undo.push(() => nav.classList.remove("is-away"));
  ScrollTrigger.create({
    start: 0,
    end: "max",
    onUpdate: (self) => nav.classList.toggle("is-away", self.direction === 1 && self.scroll() > 480),
  });

  gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "70% top", scrub: true } })
    .to(".hero__grid", { yPercent: -12, autoAlpha: 0, ease: "none" })
    .to(".hero__scrim", { opacity: 0, ease: "none" }, 0);

  // The headline rises a character at a time.
  const heroChars = gsap.utils.toArray(".hero .line").flatMap((line) => {
    const { chars, restore } = splitChars(line);
    undo.push(restore);
    return chars;
  });
  gsap
    .timeline({ defaults: { ease: "power3.out", duration: 0.8 } })
    .from(heroChars, { yPercent: 110, opacity: 0, duration: 1, stagger: 0.018, ease: "power4.out" })
    .from(".hero__text > :not(h1)", { y: 28, opacity: 0, stagger: 0.09 }, 0.35);

  // Section heads arrive a character at a time.
  gsap.utils.toArray("main h2:not(.visually-hidden, #contact h2)").forEach((h2) => {
    const { chars, restore } = splitChars(h2);
    undo.push(restore);
    gsap.from(chars, {
      yPercent: 110,
      opacity: 0,
      duration: 0.9,
      stagger: 0.025,
      ease: "power4.out",
      scrollTrigger: { trigger: h2, start: "top 88%", once: true },
    });
  });

  // The statement lights up word by word while it crosses the screen.
  gsap.fromTo(
    ".statement .w",
    { opacity: 0.18 },
    { opacity: 1, stagger: 0.1, ease: "none", scrollTrigger: { trigger: ".statement", start: "top 82%", end: "bottom 48%", scrub: true } },
  );

  // Photographs wipe open, then drift inside their frames.
  gsap.utils.toArray("[data-clip]").forEach((frame) => {
    gsap.fromTo(
      frame,
      { clipPath: "inset(100% 0% 0% 0%)" },
      { clipPath: "inset(0% 0% 0% 0%)", duration: 1.3, ease: "power4.out", scrollTrigger: { trigger: frame, start: "top 86%", once: true } },
    );
    const img = frame.querySelector("img");
    // A portrait keeps its zoom but hangs from the top edge without drifting, so the head is never cropped.
    if (frame.dataset.clip === "still") return gsap.set(img, { scale: 1.16, transformOrigin: "50% 0%" });
    gsap.fromTo(
      img,
      { yPercent: -7, scale: 1.16 },
      { yPercent: 7, scale: 1.16, ease: "none", scrollTrigger: { trigger: frame, start: "top bottom", end: "bottom top", scrub: true } },
    );
  });

  // The footer's name climbs out of the floor.
  const mark = splitChars(document.querySelector(".footer__mark"));
  undo.push(mark.restore);
  gsap.from(mark.chars, {
    yPercent: 105,
    stagger: 0.04,
    ease: "none",
    scrollTrigger: { trigger: ".footer", start: "top bottom", end: "bottom bottom", scrub: true },
  });

  // One reveal for everything else, as it arrives.
  gsap.set("[data-rise]", { autoAlpha: 0, y: 32 });
  ScrollTrigger.batch("[data-rise]", {
    start: "top 88%",
    once: true,
    onEnter: (els) => gsap.to(els, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08, ease: "power3.out", overwrite: true }),
  });

  return () => undo.forEach((fn) => fn());
}

// Pointer effects: a labelled cursor, magnetic buttons and a tilt on photographs.
function buildPointer() {
  const root = document.documentElement;
  const cursor = document.querySelector(".cursor");
  const label = cursor.querySelector("span");
  const cx = gsap.quickTo(cursor, "x", { duration: 0.35, ease: "power3" });
  const cy = gsap.quickTo(cursor, "y", { duration: 0.35, ease: "power3" });
  root.classList.add("has-pointer");

  const skyX = gsap.quickTo(".scene__cam", "x", { duration: 1.4, ease: "power2" });
  const skyY = gsap.quickTo(".scene__cam", "y", { duration: 1.4, ease: "power2" });

  const onMove = (e) => {
    cx(e.clientX);
    cy(e.clientY);
    skyX((e.clientX / window.innerWidth - 0.5) * -36);
    skyY((e.clientY / window.innerHeight - 0.5) * -36);
    const target = e.target.closest?.("[data-cursor]");
    cursor.classList.toggle("is-on", Boolean(target));
    if (target) label.textContent = target.dataset.cursor;
  };
  window.addEventListener("pointermove", onMove, { passive: true });

  const undo = [() => window.removeEventListener("pointermove", onMove), () => root.classList.remove("has-pointer")];
  const pull = (el, strength, props) => {
    const [a, b] = props.map((p) => gsap.quickTo(el, p, { duration: 0.5, ease: "power3" }));
    const move = (e) => {
      const r = el.getBoundingClientRect();
      const dx = (e.clientX - r.left) / r.width - 0.5;
      const dy = (e.clientY - r.top) / r.height - 0.5;
      props[0] === "x" ? (a(dx * r.width * strength), b(dy * r.height * strength)) : (a(dx * strength), b(-dy * strength));
    };
    const leave = () => { a(0); b(0); };
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    undo.push(() => { el.removeEventListener("pointermove", move); el.removeEventListener("pointerleave", leave); });
  };

  gsap.utils.toArray(".btn, .footer__socials a").forEach((el) => pull(el, 0.32, ["x", "y"]));
  gsap.utils.toArray(".shot__frame").forEach((el) => {
    gsap.set(el, { transformPerspective: 900 });
    pull(el, 14, ["rotationY", "rotationX"]);
  });

  return () => undo.forEach((fn) => fn());
}

export default function useCinematics() {
  useEffect(() => {
    document.documentElement.classList.toggle("lite", LITE);
    const mm = gsap.matchMedia();
    mm.add(MOTION, buildScroll);
    mm.add(POINTER, buildPointer);
    mm.add(MOTION, () => {
      lenis = new Lenis({
        anchors: true,
        // Hand the wheel to a nested scroller (the message box) only when it can scroll that way; a blanket
        // prevent on textareas ate page scrolls whenever the pointer rested on the contact form.
        allowNestedScroll: true,
      });
      lenis.on("scroll", ScrollTrigger.update);
      return () => { lenis.destroy(); lenis = null; };
    });
    document.fonts?.ready.then(() => ScrollTrigger.refresh());
    // React can mount the destination after the browser's initial fragment jump.
    const hash = location.hash;
    const target = hash ? document.getElementById(hash.slice(1)) : null;
    if (!window.scrollY) target?.scrollIntoView();

    // The feed and contribution image finish independently. Keep the initial fragment
    // in place until the visitor scrolls away, including when the browser anchors it first.
    const feed = document.getElementById("activity");
    const landingTop = target?.getBoundingClientRect().top;
    let landingY = window.scrollY;
    let refresh;
    const sections = new ResizeObserver((entries) => {
      if (target && location.hash === hash && entries.some(entry => entry.target === feed)) {
        const shift = target.getBoundingClientRect().top - landingTop;
        if (Math.abs(shift) < 1) landingY = window.scrollY;
        else if (window.scrollY === landingY) {
          window.scrollBy(0, shift);
          landingY = window.scrollY;
        }
      }
      // Wait for an expanding entry to settle before measuring subsequent chapters.
      clearTimeout(refresh);
      refresh = setTimeout(() => ScrollTrigger.refresh(true), 80);
    });
    sections.observe(feed);
    sections.observe(document.getElementById("experience"));

    const raf = (time) => lenis?.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      clearTimeout(refresh);
      sections.disconnect();
      mm.revert();
      gsap.ticker.remove(raf);
    };
  }, []);
}
