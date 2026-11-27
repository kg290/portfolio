import { useEffect, useRef, useState } from "react";
import GlareHover from "./GlareHover/GlareHover";

const albums = [
  {
    title: "Innerve X",
    photos: [
      { src: "/thumbs/innerve-x.jpg", full: "/Innerve%20X.jpg", alt: "Two participants on the Innerve X stage" },
      { src: "/hackathons/innerve-x.webp", alt: "Laptop and Innerve X event kits on a table" },
    ],
  },
  {
    title: "Morpheus",
    photos: [
      { src: "/hackathons/morpheus.webp", alt: "Teams working at tables in the hackathon hall" },
      { src: "/thumbs/morpheus.jpg", full: "/Morpheus.jpg", alt: "A participant posing in the Morpheus event frame" },
    ],
  },
  {
    title: "Rift 2026",
    photos: [
      { src: "/hackathons/rift.webp", alt: "Participants seated together for a Rift session" },
      { src: "/thumbs/rift.jpg", full: "/rift.jpg", alt: "A Rift 2026 event pass" },
    ],
  },
  {
    title: "VJTI Techathon",
    photos: [
      { src: "/hackathons/vjti-techathon.webp", alt: "Teams presenting at the front of a lecture hall" },
      { src: "/hackathons/vjti-techathon-2.webp", alt: "The VJTI campus courtyard" },
    ],
  },
];

function HackathonStack({ title, photos }) {
  const gallery = useRef(null);
  const [index, setIndex] = useState(0);
  const [manual, setManual] = useState(false);
  const current = photos[index];

  useEffect(() => {
    if (manual) return;
    const node = gallery.current;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer.observe(node);
    const timer = window.setInterval(() => {
      if (visible && !document.hidden && !reducedMotion.matches && !node.matches(":hover, :focus-within")) {
        setIndex(i => (i + 1) % photos.length);
      }
    }, 1000);
    return () => {
      observer.disconnect();
      window.clearInterval(timer);
    };
  }, [manual, photos.length]);

  return (
    <figure className="photo-deck" ref={gallery} aria-label={`${title} photo slideshow`}>
      <div className="shot__frame">
        {photos.map((photo, i) => (
          <img key={photo.src} className="photo-deck__tile" src={photo.src} alt=""
            data-behind={i !== index || undefined} loading="lazy" decoding="async" />
        ))}
        <a className="photo-deck__open" href={current.full ?? current.src} target="_blank" rel="noopener noreferrer"
          aria-label={`Open photo: ${current.alt}`} data-cursor="View photo">
          <GlareHover width="100%" height="100%" borderRadius="var(--radius-inner)" glareOpacity={0.4} />
        </a>
      </div>
      <figcaption>
        <span>{title}</span>
        <div className="photo-deck__dots" role="group" aria-label={`Choose a ${title} photo`}>
          {photos.map((photo, i) => (
            <button key={photo.src} type="button" aria-label={`${title}, photo ${i + 1} of ${photos.length}`} aria-current={i === index || undefined}
              onClick={() => { setManual(true); setIndex(i); }} />
          ))}
        </div>
      </figcaption>
    </figure>
  );
}

export default function HackathonGallery() {
  return (
    <div className="hackathon-gallery">
      {albums.map(album => <HackathonStack key={album.title} {...album} />)}
    </div>
  );
}
