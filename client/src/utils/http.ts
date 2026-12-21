import axios from "axios";

/** Turns a failed request into a sentence a person can act on. */
export const extractErrorMessage = (error: unknown, fallback: string): string => {
  if (axios.isAxiosError(error)) {
    if (!error.response) {
      return "Can't reach the server. Check your connection and try again.";
    }

    if (error.response.status === 401) {
      return "Your session has expired. Please sign in again.";
    }

    if (error.response.status === 413) {
      return "That upload is too large. Try smaller images.";
    }

    const responseData = error.response.data as
      | { error?: unknown; message?: unknown }
      | undefined;

    if (typeof responseData?.error === "string") {
      return responseData.error;
    }

    if (error.response.status === 403) {
      return "You don't have permission to do that.";
    }

    // Zod validation errors arrive as an array of issues.
    if (Array.isArray(responseData?.error)) {
      const firstIssue = responseData.error[0] as
        | { message?: unknown }
        | undefined;
      if (typeof firstIssue?.message === "string") {
        return firstIssue.message;
      }
    }

    if (typeof responseData?.message === "string") {
      return responseData.message;
    }

    return fallback;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  return fallback;
};
