export type YesNo = "Yes" | "No";
export type InternetAddOn = YesNo | "No internet service";

export interface CustomerData {
  gender: "Female" | "Male";
  senior_citizen: YesNo;
  partner: YesNo;
  dependents: YesNo;
  tenure_months: number;
  phone_service: YesNo;
  multiple_lines: YesNo | "No phone service";
  internet_service: "DSL" | "Fiber optic" | "No";
  online_security: InternetAddOn;
  online_backup: InternetAddOn;
  device_protection: InternetAddOn;
  tech_support: InternetAddOn;
  streaming_tv: InternetAddOn;
  streaming_movies: InternetAddOn;
  contract: "Month-to-month" | "One year" | "Two year";
  paperless_billing: YesNo;
  payment_method: "Bank transfer (automatic)" | "Credit card (automatic)" | "Electronic check" | "Mailed check";
  monthly_charges: number;
  total_charges: number;
  cltv: number;
}
export interface PredictionResponse {
  prediction: 0 | 1;
  churn_probability: number;
}
export type NumericKey = "tenure_months" | "monthly_charges" | "total_charges" | "cltv";
export type CustomerDraft = Omit<CustomerData, NumericKey> & Record<NumericKey, number | "">;

export const highRisk: CustomerData = {
  gender: "Male", senior_citizen: "No", partner: "No", dependents: "No",
  tenure_months: 5, phone_service: "Yes", multiple_lines: "No",
  internet_service: "Fiber optic", online_security: "No", online_backup: "No",
  device_protection: "No", tech_support: "No", streaming_tv: "Yes", streaming_movies: "Yes",
  contract: "Month-to-month", paperless_billing: "Yes", payment_method: "Electronic check",
  monthly_charges: 95.50, total_charges: 477.50, cltv: 2500,
};
export const lowRisk: CustomerData = {
  gender: "Male", senior_citizen: "No", partner: "Yes", dependents: "Yes",
  tenure_months: 60, phone_service: "Yes", multiple_lines: "No",
  internet_service: "DSL", online_security: "Yes", online_backup: "Yes",
  device_protection: "Yes", tech_support: "Yes", streaming_tv: "No", streaming_movies: "No",
  contract: "Two year", paperless_billing: "No", payment_method: "Credit card (automatic)",
  monthly_charges: 55, total_charges: 3300, cltv: 5500,
};
export const emptyCustomer: CustomerDraft = {
  ...highRisk, tenure_months: "", monthly_charges: "", total_charges: "", cltv: "",
};
export const internetKeys = [
  "online_security", "online_backup", "device_protection",
  "tech_support", "streaming_tv", "streaming_movies",
] as const;

// Derive a consistent payload whenever a service is enabled or disabled.
export function updateCustomer<K extends keyof CustomerDraft>(
  previous: CustomerDraft, field: K, value: CustomerDraft[K],
): CustomerDraft {
  const next: CustomerDraft = { ...previous, [field]: value };
  if (field === "phone_service") {
    next.multiple_lines = next.phone_service === "No"
      ? "No phone service"
      : previous.multiple_lines === "No phone service" ? "No" : previous.multiple_lines;
  }
  if (field === "internet_service") {
    for (const key of internetKeys) {
      next[key] = next.internet_service === "No"
        ? "No internet service"
        : previous[key] === "No internet service" ? "No" : previous[key];
    }
  }
  return next;
}

export function toPayload(draft: CustomerDraft): CustomerData {
  for (const key of ["tenure_months", "monthly_charges", "total_charges", "cltv"] as const) {
    const value = draft[key];
    if (typeof value !== "number" || !Number.isFinite(value) || value < 0) {
      throw new Error("Enter a valid non-negative value for " + key.replaceAll("_", " ") + ".");
    }
    if ((key === "cltv" || key === "tenure_months") && !Number.isInteger(value)) {
      throw new Error(key.replaceAll("_", " ") + " must be a whole number.");
    }
  }
  return draft as CustomerData;
}
