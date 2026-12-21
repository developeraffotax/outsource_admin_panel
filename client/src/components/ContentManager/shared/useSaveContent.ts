import axios from "axios";
import { useCallback, useState } from "react";
import { api } from "../../../utils/api";
import { extractErrorMessage } from "../../../utils/http";
import { toast } from "../../../utils/toast";

type SaveResult<TContent> =
  | { ok: true; content: TContent | undefined }
  | { ok: false };

/**
 * Saves a page's content with `POST /api/content/*` and reports the outcome as
 * a toast. `save` resolves with the content the server stored, so the editor
 * can refresh its form from it:
 *
 *   const result = await save<Content>("/api/content/faq", formData, "FAQs");
 *   if (result.ok && result.content) applyContent(result.content);
 */
export function useSaveContent() {
  const [saving, setSaving] = useState(false);

  const save = useCallback(
    async <TContent,>(
      path: string,
      body: FormData | object,
      pageName: string,
    ): Promise<SaveResult<TContent>> => {
      setSaving(true);
      try {
        const response = await api.post<{ content?: TContent }>(path, body);
        toast.success(
          `${pageName} saved. The website will update in a few moments.`,
        );
        return { ok: true, content: response.data?.content };
      } catch (error) {
        // An expired session must not cost the editor their work: the form
        // stays as it is, and signing in again in another tab renews the
        // session this tab uses too.
        const signedOut =
          axios.isAxiosError(error) && error.response?.status === 401;
        toast.error(
          signedOut
            ? "You have been signed out, so this was not saved. Sign in again in another tab, then come back and save. Your changes are still here."
            : extractErrorMessage(
                error,
                "We couldn't save your changes. Please try again.",
              ),
        );
        return { ok: false };
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  return { saving, save };
}
