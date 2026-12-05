// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Picture next to the login form (just decoration): two rows of people walking in a loop.

import peep1 from "../../assets/crowd/peep-01.svg";
import peep2 from "../../assets/crowd/peep-02.svg";
import peep3 from "../../assets/crowd/peep-04.svg";
import peep4 from "../../assets/crowd/peep-06.svg";
import peep5 from "../../assets/crowd/peep-08.svg";
import peep6 from "../../assets/crowd/peep-10.svg";
import "./login-story.css";

const rear = [peep4, peep3, peep6, peep1];
const front = [peep6, peep2, peep5, peep4];

// what the first three people in the front row are saying
const notes = [
  ["class", "I need my notes before the 10:00 class."],
  ["file", "I ordered the CS-301 handout online."],
  ["ready", "Mine's ready at S Block, token 084."],
];

function CrowdRow({ figures, depth, withNotes = false }) {
  // the row is drawn twice side by side, so when the first copy walks out the second one is already there
  const people = [...figures, ...figures];
  return (
    <div className={`login-crowd login-crowd--${depth}`}>
      <div className="login-track">
        {people.map((src, index) => {
          const note = withNotes ? notes[index % figures.length] : null;
          return (
            // the note is inside the person, so it walks with them
            <span className="login-person" key={index}>
              {note && <p className={`story-note story-note--${note[0]}`}>{note[1]}</p>}
              <img src={src} alt="" width="240" height="324" />
            </span>
          );
        })}
      </div>
    </div>
  );
}

export function LoginStory() {
  return (
    <aside className="login-story" aria-labelledby="campus-printing">
      <div className="login-story-copy">
        <h2 id="campus-printing">Print without the wait</h2>
        <p>Upload your file, get a token number and collect your prints when they are ready.</p>
      </div>
      <div className="login-story-art" aria-hidden="true">
        <CrowdRow figures={rear} depth="back" />
        <CrowdRow figures={front} depth="front" withNotes />
      </div>
    </aside>
  );
}
