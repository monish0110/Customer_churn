# Churn Intelligence — React + TypeScript frontend

A responsive dashboard designed for the existing Customer Churn Prediction FastAPI backend. It sends all 20 fields to your existing POST /predict endpoint and displays the actual API response. No model is bundled here, and there are no simulated probabilities in the application.

## Install into your existing project (Windows)

1. Stop the Vite server (Ctrl+C). Rename your current frontend folder to frontend_old to preserve it.
2. Extract the downloaded archive into your project root. It contains a folder named frontend, alongside your existing backend, models, notebooks, and data folders.
3. Open two VS Code terminals.

**Terminal 1 — backend** (project root, existing Python .venv):
```powershell
.\.venv\Scripts\Activate.ps1
cd backend
python -m uvicorn main:app --reload
```
The API should be running at http://127.0.0.1:8000. Check /docs if needed.

**Terminal 2 — frontend** (project root):
```powershell
cd frontend
npm ci
npm run dev
```
Open the URL printed by Vite (usually http://localhost:5173).

The included Vite proxy forwards /api/predict to http://127.0.0.1:8000/predict. For local development, you do not have to add CORS middleware or change the existing Python code.

## How to use
- Start with the prefilled example, edit any field, or load the lower-risk example.
- Selecting No for phone or internet automatically assigns the correct dataset category to dependent fields.
- Reset clears numerical fields and restores the default categorical selections.
- Predict churn sends a real HTTP request and displays the returned class and estimated probability.
- Changing the form clears old predictions to avoid showing a score for the wrong profile.
- Invalid input and backend errors are shown in the form.

## Project structure
- src/App.tsx — Dashboard, form state and submission
- src/components — SelectField, NumberField, PredictionResult
- src/types/customer.ts — Input and output types, example profiles, service synchronization and numeric checks
- src/api.ts — POST request, timeout, response validation and error handling
- src/index.css — Responsive dashboard styling
- vite.config.ts — Local API proxy

## Test and build
```powershell
npm run build
```
Run the higher- and lower-risk profiles against your actual backend to confirm predictions. The backend remains the source of truth for validation and scoring.

For production hosting, configure a reverse proxy for /api or set VITE_API_URL (example: https://your-api-host) in .env.production *before* building. If the API is hosted on a different origin, configure its CORS policy to permit the deployed frontend origin. Do not expose the local Python development server as a production service without hardening it.

The existing /predict response does not contain individual SHAP contributions, so no feature attribution is shown. The returned probability is a model estimate, not a guarantee or a calibrated risk measure.
