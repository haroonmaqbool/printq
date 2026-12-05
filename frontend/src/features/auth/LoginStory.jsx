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
import { Icon } from "../../shared/ui/Icon.jsx";
import "./login-story.css";

const rear = [peep4, peep3, peep6, peep1];
const front = [peep6, peep2, peep5, peep4];

// what the first three people in the front row are saying
const notes = [
  ["class", <>“Need this before my 10:00 class.”</>],
  ["file", <><Icon name="file" /> CS-301 handout · 24 pages</>],
  ["ready", <span>Your order is ready, token <strong>084</strong>.</span>],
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
        <h2 id="campus-printing">Skip the line at the print shop</h2>
        <p>Order your prints before you reach campus and collect them between classes.</p>
        <ul className="login-points">
          <li>Upload a PDF or pick a class handout</li>
          <li>See the price and get a token number</li>
          <li>Collect it when it is ready, pay in cash</li>
        </ul>
      </div>
      <div className="login-story-art" aria-hidden="true">
        <CrowdRow figures={rear} depth="back" />
        <CrowdRow figures={front} depth="front" withNotes />
      </div>
    </aside>
  );
}
