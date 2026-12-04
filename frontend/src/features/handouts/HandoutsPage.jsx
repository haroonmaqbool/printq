/*
 * Viva: Lists shared class PDFs and searches Django by course code after a short input delay.
 * Search, upload and delete feedback stay on this screen. Each handout card handles its own download and order links.
 */

import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Icon } from "../../shared/ui/Icon.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { useResource } from "../../shared/hooks/useResource.js";
import { HandoutCard } from "./HandoutCard.jsx";
import { Notice } from "../../shared/ui/Notice.jsx";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";
import { ResourceState } from "../../shared/ui/ResourceState.jsx";

export function HandoutsPage() {
  const [course, setCourse] = useState("");
  const { state } = useLocation();
  const [notice, setNotice] = useState(state?.notice || "");
  const search = course.trim();
  const resource = useResource("/handouts/" + (search ? "?course=" + encodeURIComponent(search) : ""), { delay: 200 });
  return (
    <>
      <PageHeading title="Class handouts" description="Find a PDF shared for your course or upload one for your classmates."
        actions={<Link className="button button-primary" to="/handouts/new"><Icon name="upload" /> Upload handout</Link>} />
      <div className="workspace-filter">
        <FormField label="Search by course code" type="search" placeholder="e.g. CS-301" value={course} maxLength={20}
          onChange={(event) => setCourse(event.target.value.toUpperCase())} />
      </div>
      {notice && <p className="workspace-success" role="status">{notice}</p>}
      <ResourceState resource={resource}>{(items) => items.length ? (
        <div className="workspace-card-grid">
          {items.map((item) => (
            <HandoutCard key={item.id} item={item} onDeleted={() => { setNotice("Handout deleted."); resource.reload(); }} />
          ))}
        </div>
      ) : <Notice title={search ? "No matching handouts" : "No handouts yet"}>
        {search ? "Try a different course code." : "Upload a class PDF to share it here."}
      </Notice>}</ResourceState>
    </>
  );
}
