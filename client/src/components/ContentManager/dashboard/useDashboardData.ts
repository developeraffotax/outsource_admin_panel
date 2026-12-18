import { useEffect, useState } from "react";
import axios from "axios";
import type { Dayjs } from "dayjs";
import { api } from "../../../utils/api";

export type DateRange = [Dayjs, Dayjs] | null;

const describeError = (err: unknown): string => {
  const status = axios.isAxiosError(err) ? err.response?.status : undefined;
  if (status === 401) return "Your session has expired. Please sign in again.";
  if (status === 403) return "You need admin access to view the dashboard.";
  return "Couldn't load this data. Refresh to try again.";
};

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
        setError(describeError(err));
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