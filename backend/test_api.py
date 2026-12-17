from fastapi.testclient import TestClient
from main import app
import pytest

client = TestClient(app)

def test_home():
    response = client.get("/")

    assert response.status_code == 200

@pytest.fixture
def customer_data():
    return {
        "gender": "Male",
        "senior_citizen": "No",
        "partner": "No",
        "dependents": "No",
        "tenure_months": 5,
        "phone_service": "Yes",
        "multiple_lines": "No",
        "internet_service": "Fiber optic",
        "online_security": "No",
        "online_backup": "No",
        "device_protection": "No",
        "tech_support": "No",
        "streaming_tv": "Yes",
        "streaming_movies": "Yes",
        "contract": "Month-to-month",
        "paperless_billing": "Yes",
        "payment_method": "Electronic check",
        "monthly_charges": 95.50,
        "total_charges": 477.50,
        "cltv": 2500
    }

def test_predict(customer_data):
    response = client.post("/predict", json = customer_data)

    assert response.status_code == 200
    result = response.json()

    assert result["prediction"] in [0,1]
    assert 0<= result["churn_probability"] <= 1


def test_invalid_gender(customer_data):
    customer_data["gender"] = "computer"

    response = client.post("/predict", json = customer_data)

    assert response.status_code == 422

    errors = response.json()["detail"]

    assert errors[0]["loc"] == ["body","gender"]
    assert errors[0]["type"] == "literal_error"


def test_invalid_tenure(customer_data):
    customer_data["tenure_months"] = -5

    response = client.post("/predict", json=customer_data)

    assert response.status_code == 422

    errors = response.json()["detail"]

    assert errors[0]["loc"] == ["body", "tenure_months"]
    assert errors[0]["type"] == "greater_than_equal"


def test_invalid_phone_service(customer_data):
    customer_data["phone_service"] = "No"
    customer_data["multiple_lines"] = "Yes"

    response = client.post("/predict", json=customer_data)

    assert response.status_code == 422