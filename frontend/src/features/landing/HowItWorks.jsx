// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Popup that explains how a print order works.

export function HowItWorks({ dialogRef }) {
  return (
    <dialog ref={dialogRef} className="how-it-works">
      <h2>How it works</h2>
      <ol>
        <li>Upload your PDF or pick a class handout.</li>
        <li>Choose pages, copies and binding, then place the order.</li>
        <li>You get a token number and a notification when it is printed.</li>
        <li>Show your token at the print shop and pay in cash.</li>
      </ol>
      <button className="button button-outline" type="button" onClick={() => dialogRef.current.close()}>
        Close
      </button>
    </dialog>
  );
}
