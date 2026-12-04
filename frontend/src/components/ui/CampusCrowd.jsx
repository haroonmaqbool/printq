import { useState } from "react";
import { Icon } from "./Icon";
import "./campus-crowd.css";

// Open Peeps by Pablo Stanley (CC0), https://www.openpeeps.com/
const portraits = Object.values(import.meta.glob("../../assets/crowd/peep-*.svg", {
  eager: true,
  import: "default",
  query: "?url",
}));

// [portrait index, position across the row, relative size]
const rows = [
  {
    lane: "back",
    figures: [
      [4, 5, 91], [1, 16, 109], [7, 28, 94],
      [3, 39, 112], [8, 51, 106], [0, 63, 98],
      [5, 75, 110], [2, 87, 105], [9, 98, 95],
    ],
  },
  {
    lane: "front",
    figures: [
      [6, 0, 110], [2, 12, 99], [9, 24, 115],
      [5, 36, 103], [0, 48, 116], [8, 60, 106],
      [3, 72, 100], [7, 84, 113], [1, 96, 109],
    ],
  },
];

export function CampusCrowd() {
  const [walk, setWalk] = useState(0);

  return (
    <div className="campus-scene">
      <div className="page-width campus-scene-controls">
        <a className="campus-pickup" href="#print-preview">
          <Icon name="pickup" />
          <span>Sample pickup</span>
          <strong>084</strong>
        </a>
        <button className="campus-replay" type="button" onClick={() => setWalk((current) => current + 1)}>
          <Icon name="replay" />
          Replay walk
        </button>
      </div>
      <div className="campus-crowd" key={walk} aria-hidden="true">
        {rows.map(({ lane, figures }) => (
          <div className={`campus-crowd-lane campus-crowd-lane--${lane}`} key={lane}>
            {figures.map(([portrait, position, size], index) => (
              <span
                className="campus-walker"
                key={portrait}
                style={{
                  "--position": `${position}%`,
                  "--size": size / 100,
                  "--step-delay": `-${index * 70}ms`,
                }}
              >
                <img src={portraits[portrait]} alt="" width="240" height="324" draggable={false} />
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
