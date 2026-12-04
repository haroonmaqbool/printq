// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// New order page (a handout can be picked from the URL).

import { useSearchParams } from "react-router-dom";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { PrintOrderForm } from "./PrintOrderForm.jsx";

export function NewOrderPage() {
  const [query] = useSearchParams();
  const preselected = query.get("handout") || "";
  return (
    <>
      <PageHeading title="New print order" description="Choose a document, set your print options, and get a pickup token."
        back={["/", "My Orders"]} />
      <PrintOrderForm key={preselected} preselected={preselected} />
    </>
  );
}
