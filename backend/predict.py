import joblib
from pathlib import Path
import pandas as pd

MODEL_PATH = (
    Path(__file__).resolve().parent.parent
    /"models"
    /"churn_model.joblib"
)

model = joblib.load(MODEL_PATH)

print("Model loaded successfully")


def predict_customer(customer_data):

    input_df = pd.DataFrame([customer_data])

    prediction = model.predict(input_df)[0]

    probability = model.predict_proba(input_df) [0,1]

    return {
        "prediction": int(prediction),
        "churn_probability": float(probability)
    }

