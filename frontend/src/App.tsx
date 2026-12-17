import { useState } from "react";
import type { FormEvent } from "react";
import SelectField from "./components/SelectField";
import NumberField from "./components/NumberField";
import PredictionResult from "./components/PredictionResult";
import { predictCustomer } from "./api";
import { highRisk, lowRisk, emptyCustomer, updateCustomer, toPayload, internetKeys } from "./types/customer";
import type { CustomerDraft, CustomerData, PredictionResponse } from "./types/customer";

const yesNo = ["No", "Yes"] as const;
const internetLabels = ["Online security", "Online backup", "Device protection", "Technical support", "Streaming TV", "Streaming movies"];
function App() {
  const [customer, setCustomer] = useState<CustomerDraft>({ ...highRisk });
  const [result, setResult] = useState<PredictionResponse | null>(null);
  const [submitted, setSubmitted] = useState<CustomerData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  function change<K extends keyof CustomerDraft>(field: K, value: CustomerDraft[K]) {
    setCustomer(previous => updateCustomer(previous, field, value));
    setResult(null); setSubmitted(null); setError("");
  }
  function loadProfile(profile: CustomerDraft) {
    setCustomer({ ...profile }); setResult(null); setSubmitted(null); setError("");
  }
  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    setLoading(true); setError(""); setResult(null); setSubmitted(null);
    try {
      const payload = toPayload(customer);
      const prediction = await predictCustomer(payload);
      setResult(prediction); setSubmitted(payload);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Prediction failed.");
    } finally { setLoading(false); }
  }
  const noPhone = customer.phone_service === "No";
  const noInternet = customer.internet_service === "No";

  return (
    <div className="app-shell">
      <header className="mobile-header"><span className="brand-mark">C<span>•</span></span><strong>Churn Intelligence</strong></header>
      <aside className="sidebar">
        <a href="#top" className="brand"><span className="brand-mark">C<span>•</span></span><div><strong>Churn Intelligence</strong><small>Retention workspace</small></div></a>
        <nav aria-label="Dashboard sections">
          <span className="nav-label">Workspace</span>
          <a className="nav-active" href="#top"><span className="nav-icon">▤</span> Risk assessment</a>
          <a href="#customer"><span className="nav-icon">○</span> Customer profile</a>
          <a href="#services"><span className="nav-icon">▥</span> Service details</a>
          <a href="#billing"><span className="nav-icon">▰</span> Billing & contract</a>
        </nav>
        <div className="sidebar-bottom">
          <div className="model-marker"><span className="model-dot"/><div><strong>Random Forest</strong><small>Telco churn model</small></div></div>
          <p>Customer retention analytics</p>
        </div>
      </aside>
      <main className="main" id="top">
        <div className="topbar"><span>Workspace <b>/</b> Risk assessment</span><span className="top-tag">Local prediction API</span></div>
        <div className="page-heading"><div><h1>Customer churn prediction</h1><p>Assess customer retention risk using account and service information.</p></div><button className="button secondary" type="button" onClick={() => loadProfile(emptyCustomer)} disabled={loading}>Reset form</button></div>
        <div className="dashboard-grid">
          <form onSubmit={handleSubmit} className="form-column">
            <section className="card preset-card">
              <div><h2>Example profiles</h2><p>Load a sample customer to test your API.</p></div>
              <div className="preset-buttons"><button type="button" className="button small secondary" disabled={loading} onClick={() => loadProfile(highRisk)}>Higher risk example</button><button type="button" className="button small secondary" disabled={loading} onClick={() => loadProfile(lowRisk)}>Lower risk example</button></div>
            </section>
            <fieldset disabled={loading}>
              <section className="card form-card" id="customer">
                <div className="card-heading"><div className="heading-group"><div><h2>Customer profile</h2><p>Demographics and account tenure</p></div></div></div>
                <div className="fields-grid">
                  <SelectField<CustomerDraft["gender"]> label="Gender" options={["Female", "Male"]} value={customer.gender} onChange={v => change("gender", v)}/>
                  <SelectField<CustomerDraft["senior_citizen"]> label="Senior citizen" options={yesNo} value={customer.senior_citizen} onChange={v => change("senior_citizen", v)}/>
                  <SelectField<CustomerDraft["partner"]> label="Partner" options={yesNo} value={customer.partner} onChange={v => change("partner", v)}/>
                  <SelectField<CustomerDraft["dependents"]> label="Dependents" options={yesNo} value={customer.dependents} onChange={v => change("dependents", v)}/>
                  <NumberField label="Tenure (months)" value={customer.tenure_months} onChange={v => change("tenure_months", v)}/>
                </div>
              </section>
              <section className="card form-card" id="services">
                <div className="card-heading"><div className="heading-group"><div><h2>Service details</h2><p>Connectivity and subscribed add-ons</p></div></div></div>
                <div className="fields-grid">
                  <SelectField<CustomerDraft["phone_service"]> label="Phone service" options={yesNo} value={customer.phone_service} onChange={v => change("phone_service", v)}/>
                  <SelectField<CustomerDraft["multiple_lines"]> label="Multiple lines" options={noPhone ? ["No phone service"] : yesNo} value={customer.multiple_lines} disabled={noPhone} onChange={v => change("multiple_lines", v)}/>
                  <SelectField<CustomerDraft["internet_service"]> label="Internet service" options={["DSL", "Fiber optic", "No"]} value={customer.internet_service} onChange={v => change("internet_service", v)}/>
                </div>
                <div className="subsection"><h3>Internet add-ons</h3>{noInternet && <span>Disabled because the customer has no internet service.</span>}</div>
                <div className="fields-grid">
                  {internetKeys.map((key, index) => <SelectField<CustomerDraft[typeof key]> key={key} label={internetLabels[index]} options={noInternet ? ["No internet service"] : yesNo} value={customer[key]} disabled={noInternet} onChange={v => change(key, v)}/>)}
                </div>
              </section>
              <section className="card form-card" id="billing">
                <div className="card-heading"><div className="heading-group"><div><h2>Billing & contract</h2><p>Payment method, commitment and lifetime value</p></div></div></div>
                <div className="fields-grid">
                  <SelectField<CustomerDraft["contract"]> label="Contract" options={["Month-to-month", "One year", "Two year"]} value={customer.contract} onChange={v => change("contract", v)}/>
                  <SelectField<CustomerDraft["paperless_billing"]> label="Paperless billing" options={yesNo} value={customer.paperless_billing} onChange={v => change("paperless_billing", v)}/>
                  <div className="span-two"><SelectField<CustomerDraft["payment_method"]> label="Payment method" options={["Bank transfer (automatic)", "Credit card (automatic)", "Electronic check", "Mailed check"]} value={customer.payment_method} onChange={v => change("payment_method", v)}/></div>
                  <NumberField label="Monthly charges" prefix="$" value={customer.monthly_charges} step={0.01} onChange={v => change("monthly_charges", v)}/>
                  <NumberField label="Total charges" prefix="$" value={customer.total_charges} step={0.01} onChange={v => change("total_charges", v)}/>
                  <NumberField label="Customer lifetime value (CLTV)" prefix="$" value={customer.cltv} onChange={v => change("cltv", v)}/>
                </div>
              </section>
            </fieldset>
            {error && <div role="alert" className="error-message"><strong>Prediction unsuccessful</strong><p>{error}</p></div>}
            <div className="submit-row"><span>All customer fields are required.</span><button type="submit" className="button primary" disabled={loading}>{loading ? "Predicting…" : "Predict churn"} <span aria-hidden="true">→</span></button></div>
          </form>
          <PredictionResult result={result} submitted={submitted} loading={loading}/>
        </div>
        <footer>Customer churn prediction · FastAPI + React</footer>
      </main>
    </div>
  );
}
export default App;
