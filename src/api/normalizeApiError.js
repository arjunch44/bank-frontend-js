import axios from "axios";

function pickString(value, fallback) {
  return typeof value === "string" && value.trim() ? value : fallback;
}

export function normalizeApiError(err) {
  // DO NOT include request bodies or headers here (PCI / sensitive data).
  if (axios.isAxiosError(err)) {
    const status = err.response?.status ?? 0;
    const data = err.response?.data;

    const message =
      pickString(data?.detail, null) ||
      pickString(data?.message, null) ||
      pickString(err.message, null) ||
      "Request failed";

    return { status, message };
  }

  const message = pickString(err?.message, "Something went wrong");
  return { status: 0, message };
}

