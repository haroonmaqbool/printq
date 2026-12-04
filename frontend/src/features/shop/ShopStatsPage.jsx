/*
 * Viva: Loads seven days of order counts and paid cash revenue from Django.
 * The charts make trends easy to scan, while the table gives exact values and a readable alternative to the chart.
 */

import { money } from "../../shared/lib/campus.js";
import { useResource } from "../../shared/hooks/useResource.js";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { DailyTrend, dateLabel } from "./DailyTrend.jsx";

export function ShopStatsPage() {
  const resource = useResource("/shop/stats/");
  return (
    <>
      <PageHeading title="Print shop statistics" description="Orders and paid revenue for the last seven campus dates."
        back={["/shop", "Print shop queue"]} />
      <ResourceState resource={resource}>{(records) => records.length ? (
        <div className="workspace-stack">
          <div className="stats-charts">
            <DailyTrend title="Orders" records={records} field="orders" format={String} />
            <DailyTrend title="Paid revenue" records={records} field="revenue" format={money} />
          </div>
          <section className="workspace-panel workspace-padded stats-table-panel" aria-labelledby="daily-totals">
            <h2 id="daily-totals">Daily totals</h2>
            <table className="stats-table">
              <thead><tr><th scope="col">Campus date</th><th scope="col">Orders</th><th scope="col">Paid revenue</th></tr></thead>
              <tbody>{records.map((row) => (
                <tr key={row.date}>
                  <th scope="row"><time dateTime={row.date}>{dateLabel(row.date)}</time></th>
                  <td>{row.orders}</td><td>{money(row.revenue)}</td>
                </tr>
              ))}</tbody>
            </table>
          </section>
        </div>
      ) : <Notice title="No statistics available">Daily totals will appear when the shop has order activity.</Notice>}</ResourceState>
    </>
  );
}
