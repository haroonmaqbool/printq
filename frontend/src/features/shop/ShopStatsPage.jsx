// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Shop statistics page: orders and revenue for the last 7 days.
// The admin sees a total for each shop instead of the daily table.

import { money } from "../../shared/lib/campus.js";
import { useResource } from "../../shared/hooks/useResource.js";
import { useAuth } from "../../shared/session/useAuth.js";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import { DailyTrend, dateLabel } from "./DailyTrend.jsx";
import "./stats.css";

const orderCount = new Intl.NumberFormat("en-PK");

// admin only: orders and paid revenue for each shop, with a total row
function ShopTotals() {
  const resource = useResource("/shop/totals/");
  return (
    <ResourceState resource={resource}>{(shops) => (
      <section className="workspace-panel workspace-padded stats-table-panel" aria-labelledby="shop-totals">
        <h2 id="shop-totals">All shops (all time)</h2>
        <table className="stats-table">
          <thead><tr><th scope="col">Shop</th><th scope="col">Orders</th><th scope="col">Paid revenue</th></tr></thead>
          <tbody>
            {shops.map((row) => (
              <tr key={row.shop}><th scope="row">{row.shop}</th><td>{orderCount.format(row.orders)}</td><td>{money(row.revenue)}</td></tr>
            ))}
            <tr className="stats-total">
              <th scope="row">Total</th>
              <td>{orderCount.format(shops.reduce((sum, row) => sum + row.orders, 0))}</td>
              <td>{money(shops.reduce((sum, row) => sum + Number(row.revenue), 0))}</td>
            </tr>
          </tbody>
        </table>
      </section>
    )}</ResourceState>
  );
}

export function ShopStatsPage() {
  const { user } = useAuth();
  const resource = useResource("/shop/stats/");
  return (
    <>
      <PageHeading title={user.is_superuser ? "All shops statistics" : "Print shop statistics"}
        description="Seven campus dates, including today. Paid revenue is grouped by order date."
        back={user.is_superuser ? null : ["/shop", "Print shop queue"]} />
      {user.is_superuser && <div className="workspace-stack stats-shops"><ShopTotals /></div>}
      <ResourceState resource={resource}>{(records) => records.length ? (
        <div className="workspace-stack">
          <div className="stats-charts">
            <DailyTrend title="Orders placed" records={records} field="orders" format={orderCount.format}
              emptyMessage="No orders placed in this period." />
            <DailyTrend title="Paid revenue" records={records} field="revenue" format={money}
              emptyMessage="No paid orders in this period." />
          </div>
          {!user.is_superuser && <section className="workspace-panel workspace-padded stats-table-panel" aria-labelledby="daily-totals">
            <h2 id="daily-totals">Daily totals</h2>
            <table className="stats-table">
              <thead><tr><th scope="col">Campus date</th><th scope="col">Orders</th><th scope="col">Paid revenue</th></tr></thead>
              <tbody>{records.map((row) => (
                <tr key={row.date}>
                  <th scope="row"><time dateTime={row.date}>{dateLabel(row.date)}</time></th>
                  <td>{orderCount.format(row.orders)}</td><td>{money(row.revenue)}</td>
                </tr>
              ))}</tbody>
            </table>
          </section>}
        </div>
      ) : <Notice title="No statistics available">Daily totals will appear when the shop has order activity.</Notice>}</ResourceState>
    </>
  );
}
