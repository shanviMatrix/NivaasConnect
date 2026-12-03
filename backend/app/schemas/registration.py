
from pydantic import BaseModel, ConfigDict, Field, field_validator


class ResidentRegistrationCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    full_name: str = Field(min_length=2, max_length=100)
    email: str = Field(min_length=5, max_length=150)
    phone: str | None = Field(default=None, max_length=10)
    apartment_id: int = Field(gt=0)
    username: str = Field(min_length=3, max_length=80)
    password: str = Field(min_length=12, max_length=128)

    @field_validator("full_name", "email", "username")
    @classmethod
    def clean_text(cls, value):
        value = value.strip()
        if not value:
            raise ValueError("This field cannot be empty.")
        return value

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value):
        return value.lower()

    @field_validator("phone")
    @classmethod
    def clean_phone(cls, value):
        if value is None or value.strip() == "":
            return None

        value = value.strip()

        if not value.isdigit() or len(value) != 10:
            raise ValueError("Phone number must contain exactly 10 digits.")

        return value


class RegistrationDecision(BaseModel):
    model_config = ConfigDict(extra="forbid")

    action: str = Field(pattern="^(Approved|Rejected)$")
