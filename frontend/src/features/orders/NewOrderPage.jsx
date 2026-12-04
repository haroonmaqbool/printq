/*
 * Viva: Opens the new-order form and reads an optional handout ID from the URL.
 * The handout ID preselects a shared PDF when a student clicks Order my copy from the handout list.
 */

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
