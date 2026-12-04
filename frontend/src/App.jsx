// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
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
