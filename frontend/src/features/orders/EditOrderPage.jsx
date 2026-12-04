/*
 * Viva: Loads an existing order and opens the shared order form if its status is pending.
 * The original document stays fixed. Django also rejects changes if the order leaves the pending state.
 */

import { useParams } from "react-router-dom";
import { useResource } from "../../shared/hooks/useResource.js";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { PrintOrderForm } from "./PrintOrderForm.jsx";

export function EditOrderPage() {
  const { id } = useParams();
  const path = "/orders/" + encodeURIComponent(id);
  const resource = useResource(path + "/", { poll: true });
  return (
    <>
      <PageHeading title={"Edit order #" + id} back={[path, "Order details"]} />
      <ResourceState resource={resource}>{(order) => order.status !== "pending"
        ? <Notice title="This order can no longer be edited">Only pending orders can be changed.</Notice>
        : <PrintOrderForm key={order.id} order={order} />}</ResourceState>
    </>
  );
}
