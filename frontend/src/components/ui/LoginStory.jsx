import peep1 from "../../assets/crowd/peep-01.svg";
import peep2 from "../../assets/crowd/peep-02.svg";
import peep3 from "../../assets/crowd/peep-04.svg";
import peep4 from "../../assets/crowd/peep-06.svg";
import peep5 from "../../assets/crowd/peep-08.svg";
import peep6 from "../../assets/crowd/peep-10.svg";
import { Icon } from "./Icon.jsx";

const rear = [peep4, peep3, peep6, peep1];
const front = [peep6, peep2, peep5, peep4];

function CrowdRow({ figures, depth }) {
  return (
    <div className={`login-crowd login-crowd--${depth}`}>
      {figures.map((src) => <img key={src} src={src} alt="" width="240" height="324" />)}
    </div>
  );
}

export function LoginStory() {
  return (
    <aside className="login-story" aria-labelledby="campus-printing">
      <div className="login-story-copy">
        <h2 id="campus-printing">Campus printing,<br /> between classes.</h2>
        <p>Send a PDF or course handout from anywhere. Check when it’s ready and show your pickup token at the counter.</p>
      </div>
      <div className="login-story-art" aria-hidden="true">
        <CrowdRow figures={rear} depth="back" />
        <CrowdRow figures={front} depth="front" />
        <p className="story-note story-note--class">“Need this before my 10:00 class.”</p>
        <p className="story-note story-note--file"><Icon name="file" /> CS-301 handout · 24 pages</p>
        <p className="story-note story-note--ready"><span>Your order is ready — token <strong>084</strong>.</span></p>
      </div>
    </aside>
  );
}
