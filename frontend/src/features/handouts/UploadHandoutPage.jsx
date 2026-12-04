/*
 * Viva: Collects the course code, title and PDF and submits them to Django as multipart form data.
 * The browser gives quick feedback for missing or oversized files. Django checks the actual PDF and counts its pages.
 */

import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../shared/session/useAuth.js";
import { ApiError } from "../../shared/api/client.js";
import { ErrorSummary } from "../../shared/forms/ErrorSummary.jsx";
import { FormField } from "../../shared/forms/FormField.jsx";
import { fieldError } from "../../shared/forms/fieldError.js";
import { useSubmission } from "../../shared/hooks/useSubmission.js";
import { PageHeading } from "../../shared/ui/PageHeading.jsx";

export function UploadHandoutPage() {
  const { request } = useAuth();
  const navigate = useNavigate();
  const { error, pending, setError, submit } = useSubmission();
  function upload(event) {
    event.preventDefault();
    if (pending) return;
    const body = new FormData(event.currentTarget);
    const course = String(body.get("course_code")).trim().toUpperCase();
    const title = String(body.get("title")).trim();
    const file = body.get("file");
    const fields = {};
    if (!/^[A-Z]+-\d+$/.test(course)) fields.course_code = "Enter a course code such as CS-301.";
    if (!title) fields.title = "Enter a handout title.";
    if (!file?.size) fields.file = "Choose a PDF file.";
    else if (file.size > 10 * 1024 * 1024) fields.file = "Choose a PDF no larger than 10 MB.";
    if (Object.keys(fields).length) return setError(new ApiError(400, "Check the highlighted fields.", fields));
    body.set("course_code", course);
    body.set("title", title);
    submit(async (signal) => {
      await request("/handouts/", { method: "POST", body, signal });
      if (!signal.aborted) navigate("/handouts", { replace: true, state: { notice: "Handout uploaded." } });
    });
  }
  return (
    <>
      <PageHeading title="Upload handout" description="Share a course PDF so other students can order a copy." back={["/handouts", "Class handouts"]} />
      <form className="workspace-panel workspace-padded workspace-stack workspace-narrow" noValidate onSubmit={upload}>
        <ErrorSummary error={error} />
        <fieldset className="form-panel bare-fieldset" disabled={pending}>
          <FormField label="Course code" name="course_code" placeholder="CS-301" maxLength={20} required autoCapitalize="characters"
            error={fieldError(error, "course_code")} />
          <FormField label="Handout title" name="title" maxLength={100} required error={fieldError(error, "title")} />
          <FormField label="PDF file" name="file" type="file" accept=".pdf,application/pdf" required error={fieldError(error, "file")} />
          <p className="workspace-muted">Maximum file size: 10 MB.</p>
        </fieldset>
        <div className="workspace-actions">
          <button className="button button-primary" type="submit" disabled={pending}>{pending ? "Uploading…" : "Upload handout"}</button>
          <Link className="button button-outline" to="/handouts">Cancel</Link>
        </div>
      </form>
    </>
  );
}
