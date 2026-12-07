/**
 * Checks whether a response payload matches the backend ApiResponse<T> envelope:
 * { success, statusCode, data, errors, traceId }
 */
export const isApiResponseEnvelope = (payload) =>
  Boolean(
    payload &&
      typeof payload === "object" &&
      !Array.isArray(payload) &&
      "success" in payload &&
      "statusCode" in payload &&
      "data" in payload,
  );

/**
 * Unwraps the `data` field from an Axios response (or raw payload)
 * returning `fallback` when the envelope is absent or `data` is null/undefined.
 */
export const unwrapApiData = (response, fallback = null) => {
  const payload = response?.data !== undefined ? response.data : response;
  if (isApiResponseEnvelope(payload)) {
    return payload.data ?? fallback;
  }
  return payload ?? fallback;
};

/**
 * Checks whether an Axios response indicates API-level success.
 */
export const isApiSuccess = (response) => {
  const payload = response?.data !== undefined ? response.data : response;
  if (isApiResponseEnvelope(payload)) {
    return Boolean(payload.success);
  }
  return Boolean(payload?.success ?? (response?.status >= 200 && response?.status < 300));
};

/**
 * Extracts a human-readable error message from a failed Axios error,
 * supporting the ApiResponse<T> `errors` array as well as legacy `message`/`title` shapes.
 */
export const getApiErrorMessage = (error, fallback = "Something went wrong.") => {
  const data = error?.response?.data;

  if (Array.isArray(data?.errors) && data.errors.length > 0) {
    const messages = data.errors
      .map((err) => err?.message)
      .filter((msg) => typeof msg === "string" && msg.trim().length > 0);
    if (messages.length > 0) {
      return messages.join(", ");
    }
  }

  if (typeof data?.message === "string" && data.message.trim().length > 0) {
    return data.message;
  }

  if (typeof data?.title === "string" && data.title.trim().length > 0) {
    return data.title;
  }

  if (typeof error?.message === "string" && error.message.trim().length > 0) {
    return error.message;
  }

  return fallback;
};
