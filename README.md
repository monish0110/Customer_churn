# Customer Churn Prediction

## Live Demo

- [Try the Live Application](https://customer-churn-frontend-egk8.onrender.com/)
- [API Documentation (Swagger UI)](https://customer-churn-api-qm62.onrender.com/docs)

> Note: The backend is hosted on Render's free tier.
> The first prediction after inactivity may take a minute or longer
> as the server wakes up.

An end-to-end machine learning application that predicts whether a telecom customer is likely to churn (leave the service). The project combines exploratory data analysis, a trained Random Forest classifier, a REST API, a React interface, and containerized deployment using Docker Compose.

## Overview

Customer churn can lead to recurring revenue loss. Identifying customers who are more likely to leave can help a telecom business prioritize retention efforts. This project estimates churn risk from customer demographics, subscription details, contract information, and billing data.

The application accepts customer information and returns a predicted class and estimated churn probability. It is a portfolio project based on the IBM Telco Customer Churn dataset, not a live retention system.

## Features

- Exploratory data analysis and preprocessing
- Logistic Regression and Random Forest model comparison
- Hyperparameter tuning using cross-validation
- Classification threshold analysis using out-of-fold probabilities
- Global feature importance and SHAP-based local and global interpretability
- REST API with request validation, response schemas, logging, and automated tests
- Interactive React + TypeScript prediction form
- Separate Docker images for the backend and frontend
- Docker Compose orchestration and Nginx reverse proxy

## Architecture

```mermaid
flowchart TD
    A["Browser: localhost:8080"] -->|POST /api/predict| B["Frontend container: Nginx + React"]
    B -->|POST /predict| C["Backend container: FastAPI"]
    C --> D["Pydantic input validation"]
    D --> E["Saved scikit-learn pipeline"]
    E --> F["Preprocessing + Random Forest"]
    F --> G["Prediction and estimated churn probability"]
    G --> C
    C --> B
    B --> A
```

Nginx serves the compiled React application and forwards requests from `/api/predict` to the FastAPI service at `http://churn-api:8000/predict` over the internal Docker Compose network.

## Technology Stack

| Component | Technologies |
| --- | --- |
| Data analysis | Python, pandas, NumPy, Matplotlib, Seaborn |
| Machine learning | scikit-learn |
| Explainability | SHAP, Random Forest feature importance |
| Model serialization | Joblib |
| API | FastAPI, Pydantic, Uvicorn |
| Testing | pytest |
| Frontend | React, TypeScript, Vite |
| Web server / reverse proxy | Nginx |
| Containerization | Docker, Docker Compose |
| Version control | Git, GitHub |

## Dataset and Machine Learning Workflow

The project uses the IBM Telco Customer Churn dataset, containing 7,043 customer records. The target variable is binary: `0` indicates a customer who stayed and `1` indicates a customer who churned.

The modeling dataset was split into 5,634 training records and 1,409 held-out test records using a stratified split.

### Preprocessing

The model takes 20 input features, which are transformed into 47 features by the preprocessing pipeline.

- StandardScaler for numerical features
- OneHotEncoder for categorical features, configured to handle unknown categories
- ColumnTransformer to combine transformations
- A scikit-learn Pipeline to apply consistent preprocessing at inference time

### Training and Evaluation

Logistic Regression was used as a baseline. Random Forest was selected for its stronger churn-class performance in the experiments. The training workflow included grid-search hyperparameter tuning, stratified five-fold cross-validation, and evaluation of classification thresholds.

### Held-out Test Performance

The following rounded metrics were obtained for the Random Forest at the default classification threshold of 0.50.

| Class | Precision | Recall | F1-score | Support |
| --- | ---: | ---: | ---: | ---: |
| 0 — No churn | 0.90 | 0.77 | 0.83 | 1,035 |
| 1 — Churn | 0.55 | 0.78 | 0.64 | 374 |
| Macro average | 0.72 | 0.77 | 0.73 | 1,409 |
| Weighted average | 0.81 | 0.77 | 0.78 | 1,409 |

**Overall accuracy:** 77%

Threshold tuning was explored using out-of-fold predicted probabilities from stratified five-fold cross-validation, as well as `TunedThresholdClassifierCV`.

| Threshold experiment | Accuracy | Churn precision | Churn recall | Churn F1 |
| --- | ---: | ---: | ---: | ---: |
| Default (0.50) | 0.77 | 0.55 | 0.78 | 0.64 |
| CV-tuned (approximately 0.5254) | 0.77 | 0.55 | 0.74 | 0.63 |

The tuned threshold did not improve held-out churn F1 in this experiment. Churn-class precision, recall, and F1 are reported alongside accuracy to account for the class imbalance.

### Model Explainability

Global Random Forest feature importance identified several influential features, including:

- Month-to-month contract
- Customer tenure
- Total charges
- Lack of technical support
- Lack of online security

SHAP analysis was also used to examine feature contributions across customers and explain individual predictions. Feature importance and SHAP values describe model behavior rather than establish causal relationships.

## Project Structure

```text
Customer_churn/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── predict.py           # Model loading and inference
│   ├── schemas.py           # Pydantic schemas
│   └── test_api.py          # API tests
├── data/                    # Dataset
├── frontend/
│   ├── src/                 # React + TypeScript source
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   ├── Dockerfile
│   ├── .dockerignore
│   └── nginx.conf
├── models/
│   └── churn_model.joblib   # Trained model pipeline
├── notebooks/
│   └── main.ipynb          # EDA, training, evaluation and SHAP
├── Dockerfile               # Backend image configuration
├── .dockerignore
├── compose.yaml             # Multi-container configuration
├── requirements.txt
├── .gitignore
└── README.md
```

## Getting Started

### Prerequisites

- Git
- Docker Desktop or Docker Engine with the Docker Compose plugin

Python and Node.js do not need to be installed separately when running the containerized application.

### Run with Docker Compose

Clone the repository:

```bash
git clone https://github.com/monish0110/Customer_churn.git
cd Customer_churn
```

Build and start both services:

```bash
docker compose up --build -d
```

Open the following URLs:

| Service | URL |
| --- | --- |
| React application | http://localhost:8080 |
| FastAPI interactive documentation | http://localhost:8000/docs |

Check container status:

```bash
docker compose ps
```

View application logs:

```bash
docker compose logs -f
```

Stop and remove the Compose-managed containers and network:

```bash
docker compose down
```

## API Documentation

The FastAPI application exposes an interactive Swagger UI at `/docs`.

### POST /predict

Accepts customer details in JSON format and returns a predicted churn class and estimated churn probability.

Example request:

```json
{
  "gender": "Female",
  "senior_citizen": "No",
  "partner": "No",
  "dependents": "No",
  "tenure_months": 3,
  "phone_service": "Yes",
  "multiple_lines": "No",
  "internet_service": "Fiber optic",
  "online_security": "No",
  "online_backup": "No",
  "device_protection": "No",
  "tech_support": "No",
  "streaming_tv": "No",
  "streaming_movies": "No",
  "contract": "Month-to-month",
  "paperless_billing": "Yes",
  "payment_method": "Electronic check",
  "monthly_charges": 85.0,
  "total_charges": 255.0,
  "cltv": 3000
}
```

Illustrative response (the actual prediction depends on the input):

```json
{
  "prediction": 1,
  "churn_probability": 0.89
}
```

- `prediction`: 0 = no churn, 1 = churn.
- `churn_probability`: the model's estimated probability of churn, between 0 and 1.

Pydantic checks input types, accepted categorical values, numeric constraints, and consistency between service-related fields before inference.

## Testing and Reliability

The backend includes automated API tests covering successful predictions and invalid customer inputs. The application also includes API exception handling and logging to help diagnose failures.

## Limitations and Future Work

- Model performance is based on a held-out split of the IBM dataset and may not generalize to other telecom providers.
- The predicted probability has not been established as a calibrated real-world risk estimate.
- Features such as customer lifetime value (CLTV) should be checked for availability at prediction time to avoid data leakage in a real deployment.
- Future improvements include probability calibration, cost-sensitive threshold selection, monitoring for data drift, cloud deployment, and automated CI/CD.

## Author

**Monish Kumar** — BCA Data Science student | Machine Learning & AI Engineering

[GitHub profile](https://github.com/monish0110)
