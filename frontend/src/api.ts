import type { CustomerData, PredictionResponse } from "./types/customer";

const apiBase = (
  import.meta.env.VITE_API_BASE_URL || "/api"
).replace(/\/+$/, "");

function isPrediction(value: unknown): value is PredictionResponse {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  return (data.prediction === 0 || data.prediction === 1) &&
    typeof data.churn_probability === "number" &&
    Number.isFinite(data.churn_probability) &&
    data.churn_probability >= 0 && data.churn_probability <= 1;
}

function errorMessage(body: unknown, status: number): string {
  const detail = body && typeof body === "object" ? (body as Record<string, unknown>).detail : undefined;
  if (Array.isArray(detail)) {
    return detail.map(error => {
      if (!error || typeof error !== "object") return "Invalid customer data.";
      const location = Array.isArray(error.loc) ? error.loc.filter((part: unknown) => part !== "body").join(".") : "";
      return (location ? location + ": " : "") + (typeof error.msg === "string" ? error.msg : "Invalid value.");
    }).join("\n");
  }
  if (status >= 500) return "The prediction service encountered an error. Check that FastAPI is running and inspect the backend terminal.";
  if (typeof detail === "string") return detail;
  return "The prediction request failed (HTTP " + status + ").";
}

export async function predictCustomer(customer: CustomerData): Promise<PredictionResponse> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);
  try {
    let response: Response;
    try {
      response = await fetch(apiBase + "/predict", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify(customer),
        signal: controller.signal,
      });
    } catch {
      throw new Error(controller.signal.aborted
        ? "The prediction request timed out. Please try again."
        : "Could not reach the prediction API. Start your FastAPI backend and try again.");
    }
    const body = await response.json().catch(() => null);
    if (!response.ok) throw new Error(errorMessage(body, response.status));
    if (!isPrediction(body)) throw new Error("The server returned an unexpected prediction response.");
    return body;
  } finally {
    clearTimeout(timeout);
  }
}
