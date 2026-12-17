import type { PredictionResponse, CustomerData } from "../types/customer";

interface Props { result: PredictionResponse | null; submitted: CustomerData | null; loading: boolean; }
export default function PredictionResult({ result, submitted, loading }: Props) {
  const score = result ? result.churn_probability * 100 : 0;
  const churn = result?.prediction === 1;
  return (
    <aside className="results" aria-label="Prediction results">
      <section className="result-card card" aria-live="polite">
        <div className="card-heading"><div><h2>Churn prediction</h2><p>Individual customer assessment</p></div><span className="small-icon">↗</span></div>
        <div className={"gauge-area " + (result ? churn ? "risk-high" : "risk-low" : "")}>
          <div className="gauge" style={{ background: result ? `conic-gradient(var(--risk-color) ${score}%, #e5eaf1 0)` : undefined }}>
            <div className="gauge-inner">
              <span className="gauge-number">{loading ? "…" : result ? score.toFixed(1) + "%" : "—"}</span>
              <span className="gauge-label">Churn probability</span>
            </div>
          </div>
          {loading ? <span className="result-pill neutral">Calculating prediction…</span>
            : result ? <span className={"result-pill " + (churn ? "danger" : "success")}>
              <span className="status-dot"/>{churn ? "Predicted to churn" : "Predicted to stay"}
            </span> : <span className="result-pill neutral">Awaiting prediction</span>}
          <p className="result-description">{loading ? "Sending customer details to your prediction API." : result
            ? "Estimated by your trained Random Forest model. This is not a guaranteed outcome."
            : "Complete the customer details and run a prediction to see the estimated churn probability."}</p>
        </div>
        <div className="probability-breakdown">
          <div><span><i className="dot churn-dot"/> Churn</span><strong>{result ? score.toFixed(1) + "%" : "—"}</strong></div>
          <div><span><i className="dot stay-dot"/> Stay</span><strong>{result ? (100-score).toFixed(1) + "%" : "—"}</strong></div>
          <div className="distribution" style={{background: result ? "#1e9a82" : undefined}} aria-hidden="true"><div style={{width: result ? score+"%" : "0%"}}/></div>
        </div>
      </section>
      <section className="card summary-card">
        <div className="card-heading"><div><h2>Prediction details</h2><p>Submitted customer profile</p></div></div>
        <dl>
          <div><dt>Contract</dt><dd>{submitted?.contract ?? "—"}</dd></div>
          <div><dt>Customer tenure</dt><dd>{submitted ? submitted.tenure_months + " months" : "—"}</dd></div>
          <div><dt>Monthly charges</dt><dd>{submitted ? "$" + submitted.monthly_charges.toFixed(2) : "—"}</dd></div>
          <div><dt>Internet service</dt><dd>{submitted?.internet_service ?? "—"}</dd></div>
          <div><dt>Model</dt><dd>Random Forest</dd></div>
        </dl>
      </section>
      <div className="note"><strong>About this score</strong><p>Use this estimate as a decision-support signal, not as proof that a customer will leave. The API returns predictions, not causal explanations.</p></div>
    </aside>
  );
}
