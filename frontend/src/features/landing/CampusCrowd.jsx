// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// People walking with chat bubbles on the home page (just decoration).

import { useEffect, useRef, useState } from "react";
import "./campus-crowd.css";

// Open Peeps by Pablo Stanley (CC0), https://www.openpeeps.com/
const portraitFiles = import.meta.glob("../../assets/crowd/peep-*.svg", {
  eager: true,
  import: "default",
  query: "?url",
});
const portraits = Object.keys(portraitFiles).sort().map((path) => portraitFiles[path]);

// [portrait index, relative size]
const rows = [
  {
    lane: "back",
    figures: [
      [4, 0.91], [10, 1.09], [7, 0.94], [13, 1.12],
      [8, 1.06], [16, 0.98], [5, 1.10], [19, 1.05],
      [9, 0.95], [14, 1.07], [2, 0.93], [11, 1.02],
    ],
  },
  {
    lane: "front",
    figures: [
      [6, 1.10], [12, 0.99], [9, 1.15], [15, 1.03],
      [0, 1.16], [17, 1.06], [3, 1.00], [18, 1.13],
      [1, 1.09], [10, 0.95], [4, 1.11], [16, 1.02],
    ],
  },
];

const conversations = [
  ["Between classes", "I need this before my 10:00."],
  ["Print options", "Can I print it double-sided?"],
  ["Handout", "I found the CS-301 lab manual."],
  ["Print settings", "Two copies for our group."],
  ["Pickup", "Mine’s ready. I’ve got token 084."],
  ["Page range", "I only need pages 12 to 18."],
  ["On campus", "I’ll grab mine after class."],
  ["Handout", "Did you find the tutorial sheet?"],
  ["Print queue", "My order’s printing now."],
  ["Pickup", "Meet me at the print counter."],
];

// which people in the front row talk (their index in the row)
const speakerIndexes = [1, 5, 9];

function CrowdLane({ lane, figures, bubbles = {} }) {
  return (
    <div className={`campus-crowd-lane campus-crowd-lane--${lane}`}>
      <div className="campus-crowd-track">
        {[0, 1, 2].map((copy) => (
          <div className="campus-crowd-group" key={copy}>
            {figures.map(([portrait, size], index) => (
              <span
                className="campus-walker"
                key={portrait}
                style={{
                  "--position": `${((index + 0.5) / figures.length) * 100}%`,
                  "--size": size,
                  "--step-delay": `-${index * 70}ms`,
                }}
              >
                {bubbles[index] && (
                  // the bubble is inside the person, so it walks with them
                  <p className="campus-bubble" data-topic={bubbles[index][0]} key={bubbles[index][1]}>
                    <span>{bubbles[index][0]}</span>
                    {bubbles[index][1]}
                  </p>
                )}
                <img src={portraits[portrait]} alt="" width="240" height="324" draggable={false} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

export function CampusCrowd() {
  const sceneRef = useRef(null);
  const [visible, setVisible] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [line, setLine] = useState(0);
  const playing = visible && !reducedMotion;

  // every few seconds the three speakers say the next lines
  const bubbles = {};
  speakerIndexes.forEach((figure, n) => {
    bubbles[figure] = conversations[(line + n * 3) % conversations.length];
  });

  useEffect(() => {
    const scene = sceneRef.current;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    function syncPreference() {
      setReducedMotion(preference.matches);
    }

    syncPreference();
    preference.addEventListener("change", syncPreference);
    observer.observe(scene);
    return () => {
      preference.removeEventListener("change", syncPreference);
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setLine((current) => (current + 1) % conversations.length), 3600);
    return () => window.clearInterval(timer);
  }, [playing]);

  return (
    <div className="campus-scene" ref={sceneRef} data-playing={playing}>
      <div className="campus-crowd" aria-hidden="true">
        {rows.map((row) => (
          <CrowdLane key={row.lane} {...row} bubbles={row.lane === "front" ? bubbles : undefined} />
        ))}
      </div>
    </div>
  );
}
