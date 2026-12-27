from fastapi import FastAPI, HTTPException
from predict import predict_customer
from schemas import CustomerData, PredictionResponse
import logging
import os
from fastapi.middleware.cors import CORSMiddleware

logging.basicConfig(
    level=logging.INFO,
    format = "%(asctime)s - %(levelname)s - %(message)s"
)

logger = logging.getLogger(__name__)

app = FastAPI()
frontend_origin = os.getenv("FRONTEND_ORIGIN", "")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[frontend_origin] if frontend_origin else [],
    allow_credentials=False,
    allow_methods=["GET", "POST"],
    allow_headers=["*"]
)

@app.get("/")
def home():
    return "Customer Churn Prediction app"


@app.post("/predict", response_model=PredictionResponse)
def predict(customer_data: CustomerData):
    try:
        logger.info("Prediction request received")
        result = predict_customer(customer_data.model_dump())
        logger.info("Prediction completed successfully")
        return result

    except Exception as e:

        logger.exception("Prediction failed")

        raise HTTPException(
            status_code=500,
            detail= 'An error occured during prediction'
        )



