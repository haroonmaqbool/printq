// PrintQ - Web Application Development course project
// Team: Haroon Maqbool, Muhammad
// Written by: Haroon Maqbool
//
// All routes live here. Pages get added as we build each step.

import { Routes, Route } from "react-router-dom";

function App() {
  return (
    <Routes>
      <Route path="*" element={<h1>PrintQ</h1>} />
    </Routes>
  );
}

export default App;
