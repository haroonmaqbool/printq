// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Shop prices page.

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
