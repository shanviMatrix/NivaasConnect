from fastapi.testclient import TestClient

from app.main import app


def test_financial_reporting_endpoints():
    with TestClient(app) as client:
        summary = client.get("/api/v1/reports/financial-summary")
        assert summary.status_code == 200
        assert {
            "total_bills",
            "total_billed",
            "total_collected",
            "total_outstanding",
            "overdue_bills",
            "collection_percentage",
        } <= summary.json().keys()

        monthly = client.get(
            "/api/v1/reports/monthly-collections?months=12"
        )
        assert monthly.status_code == 200
        assert isinstance(monthly.json(), list)

        dues = client.get("/api/v1/reports/outstanding-dues")
        assert dues.status_code == 200
        assert isinstance(dues.json(), list)

        methods = client.get("/api/v1/reports/payment-methods")
        assert methods.status_code == 200
        assert isinstance(methods.json(), list)


def test_monthly_report_rejects_invalid_range():
    with TestClient(app) as client:
        response = client.get("/api/v1/reports/monthly-collections?months=0")
        assert response.status_code == 422
