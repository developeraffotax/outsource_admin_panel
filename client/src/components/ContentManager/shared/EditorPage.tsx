import type { ReactNode } from "react";
import { liveUrl } from "../../../config/site";
import { EmptyState } from "../../ui/EmptyState";
import { Icon } from "../../ui/Icon";
import { PageHeader } from "../../ui/PageHeader";
import { PageSkeleton } from "../../ui/PageSkeleton";
import type { LoadStatus } from "./useContentLoader";

type EditorPageProps = {
  title: string;
  description: ReactNode;
  /** Path of this page on the public website, e.g. "/faqs". */
  livePath?: string;
  status: LoadStatus;
  onRetry: () => void;
  /** The editor itself, usually an <EditorForm>. Rendered once content loads. */
  children: ReactNode;
};

/**
 * Frame for a content editor: the page header, then a skeleton while the saved
 * content loads, an error with a retry if it fails, or the editor.
 *
 * The form is deliberately not shown after a failed load: saving a blank form
 * would overwrite the live page with empty content.
 */
export function EditorPage({
  title,
  description,
  livePath,
  status,
  onRetry,
  children,
}: EditorPageProps) {
  return (
    // Narrower than the data pages, with room below for the fixed save bar.
    <div className="cms-editor-page">
      <PageHeader
        title={title}
        description={description}
        actions={
          livePath && (
            <a
              href={liveUrl(livePath)}
              target="_blank"
              rel="noopener noreferrer"
              className="cms-btn-secondary"
            >
              View live page
              <Icon name="external" size={15} />
            </a>
          )
        }
      />

      {status === "loading" && <PageSkeleton withHeader={false} />}

      {status === "error" && (
        <div className="cms-card">
          <EmptyState
            tone="error"
            icon="alert"
            title="We couldn't load this page's content"
            text="Nothing has been changed. Check your connection and try again."
            action={
              <button type="button" className="cms-btn-primary" onClick={onRetry}>
                <Icon name="refresh" size={16} />
                Try again
              </button>
            }
          />
        </div>
      )}

      {status === "ready" && children}
    </div>
  );
}
