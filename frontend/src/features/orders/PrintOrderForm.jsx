// PrintQ - CSCS342 Web Application Development
// Haroon Maqbool (271047778), Muhammad Bin Saleem (271048371)
//
// Order form used for both new and edit order, shows the price from Django.

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ApiError } from "../../shared/api/client.js";
import { useAuth } from "../../shared/session/useAuth.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { useResource } from "../../shared/hooks/useResource.js";
import { campusInput, campusTimestamp, money } from "../../shared/lib/campus.js";
import { orderTitle, tokenLabel } from "./orderPresentation.js";
import { usePdfCheck } from "./usePdfCheck.js";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";
import "./order-form.css";

const maxQuotePage = 5000;
const defaults = { page_from: "1", page_to: "", copies: "1", color: false, double_sided: false, binding: "none", need_by: "", pickup_shop: "" };

function integerIn(value, min, max) {
  return /^[0-9]+$/.test(String(value)) && Number(value) >= min && Number(value) <= max;
}

export function PrintOrderForm({ order, preselected = "" }) {
  const { request } = useAuth();
  const navigate = useNavigate();
  const { pending, error, setError, submit } = useSubmission();
  const [source, setSource] = useState(preselected ? "handout" : "pdf");
  const [file, setFile] = useState(null);
  const [handoutId, setHandoutId] = useState(preselected);
  const [values, setValues] = useState(() => order ? {
    page_from: order.page_from, page_to: order.page_to, copies: order.copies, color: order.color,
    double_sided: order.double_sided, binding: order.binding, need_by: campusInput(order.need_by),
    pickup_shop: order.pickup_shop,
  } : defaults);
  const handouts = useResource(!order && source === "handout" ? "/handouts/" : null);
  const shops = useResource("/shop/locations/");
  const handout = handouts.data?.find((item) => String(item.id) === handoutId);
  const pdf = usePdfCheck(!order && source === "pdf" ? file : null);
  const pages = order?.total_pages || (source === "pdf" ? pdf.pages : handout?.total_pages);
  const maxPage = Math.min(pages || 0, maxQuotePage);
  useEffect(() => {
    if (!order && maxPage) setValues((current) => ({ ...current, page_from: "1", page_to: String(maxPage) }));
  }, [order, maxPage, file, handoutId, source]);

  const rangeValid = integerIn(values.page_from, 1, maxPage) && integerIn(values.page_to, Number(values.page_from), maxPage);
  const copiesValid = integerIn(values.copies, 1, 50);
  const options = { page_from: Number(values.page_from), page_to: Number(values.page_to), copies: Number(values.copies),
    color: values.color, binding: values.binding };

  // ask the server for the price every time the print options change
  const [quoteResult, setQuoteResult] = useState(null);
  const [quoteTry, setQuoteTry] = useState(0); // "Retry quote" adds 1, which asks again
  const optionsText = JSON.stringify(options);
  const canQuote = rangeValid && copiesValid;
  useEffect(() => {
    if (!canQuote) return;
    const controller = new AbortController();
    request("/orders/quote/", { method: "POST", body: JSON.parse(optionsText), signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setQuoteResult({ optionsText, quoteTry, price: data.price });
      })
      .catch((error) => {
        if (!controller.signal.aborted) setQuoteResult({ optionsText, quoteTry, error });
      });
    return () => controller.abort();
  }, [optionsText, canQuote, quoteTry, request]);
  const quote = canQuote && quoteResult?.optionsText === optionsText && quoteResult.quoteTry === quoteTry
    ? quoteResult : { loading: canQuote };
  const price = quote.price;
  const update = (key, value) => setValues((current) => ({ ...current, [key]: value }));

  function save(event) {
    event.preventDefault();
    if (pending) return;
    const fields = {};
    if (!pages) fields[source === "pdf" ? "file" : "handout"] = "Choose a valid PDF or handout.";
    if (!rangeValid) fields.page_from = maxPage ? "Enter a page range from 1 to " + maxPage + "." : "Choose a document first.";
    if (!copiesValid) fields.copies = "Enter a whole number from 1 to 50.";
    if (!shops.data?.some((shop) => shop.code === values.pickup_shop)) fields.pickup_shop = "Choose a pickup shop.";
    const campusDate = event.currentTarget.elements.need_by.value;
    const needBy = campusTimestamp(campusDate);
    const clock = campusDate.slice(11, 16); // "HH:MM" from "YYYY-MM-DDTHH:MM"
    if (!campusDate || !(new Date(needBy).getTime() > Date.now())) fields.need_by = "Choose a future campus date and time.";
    else if (clock < "08:00" || clock > "17:00") fields.need_by = "Choose a time between 8:00 am and 5:00 pm, when the shops are open.";
    if (Object.keys(fields).length) return setError(new ApiError(400, "Check the highlighted fields.", fields));
    if (!price || quote.error) return setError(new ApiError(400, "Wait for the price estimate or retry the quote."));
    submit(async () => {
      let body = { ...options, double_sided: values.double_sided, need_by: needBy, pickup_shop: values.pickup_shop };
      if (!order && source === "pdf") {
        const multipart = new FormData();
        multipart.append("file", file);
        for (const [key, value] of Object.entries(body)) multipart.append(key, String(value));
        body = multipart;
      } else if (!order) {
        body.handout = handout.id;
      }
      const saved = await request(order ? "/orders/" + order.id + "/" : "/orders/", {
        method: order ? "PUT" : "POST", body,
      });
      const title = order ? "Order updated." : "Order placed.";
      const notice = `${title} Show token ${tokenLabel(saved.token)} at ${saved.pickup_shop_name}.`;
      navigate("/orders/" + saved.id, { replace: true, state: { notice } });
    });
  }

  const pdfError = fieldError(pdf.error, "file") || pdf.error?.detail;
  const handoutError = fieldError(error, "handout");
  const shopError = fieldError(error, "pickup_shop");
  return (
    <form className="workspace-split" noValidate onSubmit={save}>
      <div className="workspace-stack">
        <ErrorSummary error={error} />
        <fieldset className="workspace-panel workspace-padded form-panel" disabled={pending}>
          <legend>Document</legend>
          {order ? <p className="workspace-muted">{orderTitle(order)} · {pages} pages. The original document stays with this order.</p> : (
            <>
              <div className="workspace-options" role="group" aria-label="Document source">
                <label><input type="radio" name="source" checked={source === "pdf"} onChange={() => { setFile(null); setSource("pdf"); }} /> Upload a PDF</label>
                <label><input type="radio" name="source" checked={source === "handout"} onChange={() => { setFile(null); setSource("handout"); }} /> Use a handout</label>
              </div>
              {source === "pdf" ? (
                <>
                  <FormField label="PDF file" type="file" accept=".pdf,application/pdf" required
                    onChange={(event) => setFile(event.target.files[0] || null)} error={pdfError || fieldError(error, "file")} />
                  <p className="workspace-muted" role="status">{pdf.loading ? "Checking PDF…" : pdf.pages ? pdf.pages + " pages verified" : "Maximum file size: 10 MB."}</p>
                  {pdf.error && (pdf.error.status === 0 || pdf.error.status >= 500) &&
                    <button type="button" className="button button-outline" onClick={pdf.retry}>Retry PDF check</button>}
                </>
              ) : (
                <ResourceState resource={handouts}>{(choices) => choices.length ? (
                  <label className="workspace-field">Class handout
                    <select value={handout ? handoutId : ""} required onChange={(event) => setHandoutId(event.target.value)}
                      aria-invalid={Boolean(handoutError)} aria-describedby={handoutError ? "handout-error" : undefined}>
                      <option value="">Select a handout</option>
                      {choices.map((item) => <option key={item.id} value={item.id}>{item.course_code} · {item.title}</option>)}
                    </select>
                    {handoutError && <span className="field-error" id="handout-error">{handoutError}</span>}
                    {preselected && handoutId === preselected && !handout && <span className="workspace-muted">The linked handout is unavailable. Choose another.</span>}
                  </label>
                ) : <p className="workspace-muted">No handouts yet. <Link className="workspace-text-link" to="/handouts/new">Upload a handout</Link></p>}</ResourceState>
              )}
            </>
          )}
          {pages > maxPage && <p className="workspace-muted">The quote supports page numbers up to 5,000.</p>}
        </fieldset>
        <fieldset className="workspace-panel workspace-padded form-panel" disabled={pending}>
          <legend>Print settings</legend>
          <div className="workspace-fields workspace-fields--three">
            {[["First page", "page_from", maxPage], ["Last page", "page_to", maxPage], ["Copies", "copies", 50]].map(([label, key, max]) => (
              <FormField key={key} label={label} type="number" min="1" max={max || undefined} required value={values[key]}
                onChange={(event) => update(key, event.target.value)} error={fieldError(error, key)} />
            ))}
          </div>
          <div className="workspace-options">
            <label><input type="checkbox" checked={values.color} onChange={(event) => update("color", event.target.checked)} /> Colour printing</label>
            <label><input type="checkbox" checked={values.double_sided} onChange={(event) => update("double_sided", event.target.checked)} /> Double-sided</label>
          </div>
          <label className="workspace-field">Binding
            <select value={values.binding} onChange={(event) => update("binding", event.target.value)}>
              <option value="none">No binding</option><option value="staple">Staple</option><option value="spiral">Spiral</option>
            </select>
          </label>
          <ResourceState resource={shops}>{(locations) => (
            <label className="workspace-field">Pickup shop
              <select name="pickup_shop" value={values.pickup_shop} required
                onChange={(event) => update("pickup_shop", event.target.value)}
                aria-invalid={Boolean(shopError)} aria-describedby={shopError ? "pickup-shop-error" : undefined}>
                <option value="" disabled>Select a pickup shop</option>
                {locations.map((shop) => <option key={shop.code} value={shop.code}>{shop.name}</option>)}
              </select>
              {shopError && <span className="field-error" id="pickup-shop-error">{shopError}</span>}
            </label>
          )}</ResourceState>
          <FormField label="Needed by (8:00 am to 5:00 pm)" name="need_by" type="datetime-local" required defaultValue={values.need_by}
            error={fieldError(error, "need_by")} />
        </fieldset>
      </div>
      <aside className="workspace-panel workspace-padded order-quote">
        <h2>Order summary</h2><p className="workspace-muted">Pay in cash when you collect your prints.</p>
        <div className="summary-total" role="status">
          <span>Estimated total</span><strong>{price ? money(price) : quote.loading ? "Calculating…" : "—"}</strong>
        </div>
        {quote.error && <div className="workspace-quote-error">
          <p className="field-error">{quote.error.detail}</p>
          <button type="button" className="button button-outline" onClick={() => setQuoteTry((value) => value + 1)}>Retry quote</button>
        </div>}
        <button type="submit" className="button button-primary auth-submit" disabled={pending || quote.loading || !shops.data?.length}>
          {pending ? "Saving…" : order ? "Save changes" : "Place order"}
        </button>
      </aside>
    </form>
  );
}
