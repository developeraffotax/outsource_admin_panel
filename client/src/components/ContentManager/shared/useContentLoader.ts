import { useCallback, useEffect, useEffectEvent, useState } from "react";
import axios from "axios";
import { API_BASE_URL } from "../../../config/api";

export type LoadStatus = "loading" | "ready" | "error";

/**
 * Loads a page's saved content from the public `GET /api/content/*` endpoint.
 * `onLoaded` receives `response.data.content` and should fill the form with it
 * (it runs before the form is shown). Pair with <EditorPage status onRetry>.
 */
export function useContentLoader<TContent>(
  path: string,
  onLoaded: (content: TContent) => void,
) {
  const [status, setStatus] = useState<LoadStatus>("loading");
  const [attempt, setAttempt] = useState(0);
  const handleLoaded = useEffectEvent(onLoaded);

  useEffect(() => {
    const controller = new AbortController();

    axios
      .get<{ content: TContent }>(`${API_BASE_URL}${path}`, {
        signal: controller.signal,
      })
      .then((response) => {
        handleLoaded(response.data.content);
        setStatus("ready");
      })
      .catch((error: unknown) => {
        if (axios.isCancel(error)) return;
        console.warn(`Failed to load ${path}:`, error);
        setStatus("error");
      });

    return () => controller.abort();
  }, [path, attempt]);

  const retry = useCallback(() => {
    setStatus("loading");
    setAttempt((current) => current + 1);
  }, []);

  return { status, retry };
}
