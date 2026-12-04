/*
 * Viva: Loads the current price settings and gives them to the staff price form.
 * The shared resource component displays loading and errors before the form is shown.
 */

import { useResource } from "../../shared/hooks/useResource.js";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { PriceForm } from "./PriceForm.jsx";

export function ShopPricesPage() {
  const resource = useResource("/shop/prices/");
  return (
    <>
      <PageHeading title="Print prices" description="Set the prices used for new quotes and orders." back={["/shop", "Print shop queue"]} />
      <ResourceState resource={resource}>{(prices) => <PriceForm prices={prices} />}</ResourceState>
    </>
  );
}
