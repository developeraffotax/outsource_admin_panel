import { useEffect, useState } from "react";
import axios from "axios";
import type { Dayjs } from "dayjs";
import { api } from "../../../utils/api";

export type DateRange = [Dayjs, Dayjs] | null;

/** Fetches a dashboard endpoint and refetches when the date range changes. */
export function useDashboardData<T>(url: string, dateRange: DateRange) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Plain date strings keep the effect stable and match what the API expects.
  const start = dateRange?.[0].format("YYYY-MM-DD");
  const end = dateRange?.[1].format("YYYY-MM-DD");

  useEffect(() => {
    const controller = new AbortController();

    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const res = await api.get<T>(url, {
          params: start && end ? { start, end } : undefined,
          signal: controller.signal,
        });

        if (!controller.signal.aborted) {
          setData(res.data);
        }
      } catch (err) {
        if (axios.isCancel(err) || controller.signal.aborted) {
          return;
        }

        console.error(`Error fetching ${url}:`, err);
        setError("Couldn't load this data. Refresh to try again.");
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchData();

    return () => controller.abort();
  }, [url, start, end]);

  return { data, loading, error };
}