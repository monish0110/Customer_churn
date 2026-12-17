from pydantic import BaseModel, Field, model_validator
from typing import Literal


class CustomerData(BaseModel):

    gender: Literal["Female", "Male"]
    senior_citizen: Literal["No", "Yes"]
    partner: Literal["No", "Yes"]
    dependents: Literal["No", "Yes"]

    tenure_months: int = Field(ge = 0)

    phone_service: Literal["No", "Yes"]
    multiple_lines: Literal["No", "No phone service", "Yes"]
    internet_service: Literal["DSL", "Fiber optic", "No"]

    online_security: Literal["No", "No internet service", "Yes"]
    online_backup: Literal["No", "No internet service", "Yes"]
    device_protection: Literal["No", "No internet service", "Yes"]
    tech_support: Literal["No", "No internet service", "Yes"]
    streaming_tv: Literal["No", "No internet service", "Yes"]
    streaming_movies: Literal["No", "No internet service", "Yes"]

    contract: Literal["Month-to-month", "One year", "Two year"]
    paperless_billing: Literal["No", "Yes"]

    payment_method: Literal[
        "Bank transfer (automatic)",
        "Credit card (automatic)",
        "Electronic check",
        "Mailed check"
    ]

    monthly_charges: float
    total_charges: float
    cltv: int

    @model_validator(mode = "after")
    def validate_phone_services(self):
        
        if self.phone_service == "No":
            if self.multiple_lines != "No phone service":
                raise ValueError(
                    "Customer does not have phone service"
                )

        elif self.multiple_lines == "No phone service":
            raise ValueError(
                "Customer has no phone service"
            )

        return self

    @model_validator(mode = "after")
    def validate_internet_services(self):

        internet_features = [
            self.online_security,
            self.online_backup,
            self.device_protection,
            self.tech_support,
            self.streaming_tv,
            self.streaming_movies
        ]

        for feature in internet_features:
            if self.internet_service == "No":
                if feature != "No internet service":
                    raise ValueError(
                        "Customer does not have intenet service"
                    )

            elif feature == "No internet service":
                raise ValueError(
                    "Customer has internet service"
                )

        return self


class PredictionResponse(BaseModel):
    prediction: Literal[0,1]
    churn_probability: float = Field(ge=0, le= 1)