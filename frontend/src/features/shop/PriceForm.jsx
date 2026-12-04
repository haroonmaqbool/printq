/*
 * Viva: Lets shop staff edit the four print prices in PKR and saves them through Django.
 * The inputs validate positive amounts to two decimal places. Saved server values are shown after each successful update.
 */

import { useState } from "react";
import { useAuth } from "../../shared/session/useAuth.js";
import { ApiError } from "../../shared/api/client.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { campusTime } from "../../shared/lib/campus.js";
import "./prices.css";

const priceFields = [
  ["bw_per_page", "Black and white per page"], ["color_per_page", "Colour per page"],
  ["staple_price", "Staple binding per copy"], ["spiral_price", "Spiral binding per copy"],
];

export function PriceForm({ prices }) {
  const { request } = useAuth();
  const { error, pending, setError, submit } = useSubmission();
  const [values, setValues] = useState(prices);
  const [notice, setNotice] = useState("");
  function save(event) {
    event.preventDefault();
    if (pending) return;
    setNotice("");
    const body = {};
    const errors = {};
    for (const [key] of priceFields) {
      const amount = values[key].trim();
      if (!/^\d{1,6}(\.\d{1,2})?$/.test(amount) || Number(amount) <= 0) {
        errors[key] = "Enter a positive PKR amount with at most two decimal places.";
      } else body[key] = amount;
    }
    if (Object.keys(errors).length) return setError(new ApiError(400, "Check the highlighted prices.", errors));
    submit(async (signal) => {
      const saved = await request("/shop/prices/", { method: "PUT", body, signal });
      if (!signal.aborted) { setValues(saved); setNotice("Prices saved."); }
    });
  }
  return (
    <form className="workspace-panel workspace-padded workspace-stack workspace-narrow" noValidate onSubmit={save}>
      {notice && <p className="workspace-success" role="status">{notice}</p>}
      <ErrorSummary error={error} />
      <fieldset className="form-panel bare-fieldset workspace-fields--prices" disabled={pending}>
        {priceFields.map(([key, label]) => <FormField key={key} label={label + " (PKR)"} inputMode="decimal" required
          value={values[key]} onChange={(event) => setValues({ ...values, [key]: event.target.value })}
          error={fieldError(error, key)} />)}
      </fieldset>
      <p className="workspace-muted">Last updated {campusTime(values.updated_at)}.</p>
      <div className="workspace-actions"><button type="submit" className="button button-primary" disabled={pending}>
        {pending ? "Saving…" : "Save prices"}
      </button></div>
    </form>
  );
}
