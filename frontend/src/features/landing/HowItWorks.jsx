// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Popup that explains the three steps of a print order.

const steps = [
  ["Send your file", "Upload a PDF or pick a class handout. Choose pages, copies, colour and binding, and see the price."],
  ["Wait for it", "You get a token number. The shop prints orders by when you need them, and you get a notification when yours is ready."],
  ["Pick it up", "Show your token at the print shop and pay in cash."],
];

export function HowItWorks({ dialogRef }) {
  return (
    <dialog ref={dialogRef} className="how-it-works" aria-labelledby="how-heading"
      onClick={(event) => {
        // clicking the dark area outside the box closes it
        if (event.target === event.currentTarget) dialogRef.current.close();
      }}>
      <h2 id="how-heading">How it works</h2>
      <ol>
        {steps.map(([title, text], index) => (
          <li key={title}>
            <span className="how-number">{index + 1}</span>
            <div>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          </li>
        ))}
      </ol>
      <button className="button button-primary" type="button" onClick={() => dialogRef.current.close()}>
        Got it
      </button>
    </dialog>
  );
}
