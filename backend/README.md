# NivaasConnect Backend

FastAPI backend for the NivaasConnect apartment and society management system.

## Stack
- Python, FastAPI, Pydantic
- PostgreSQL 18 and Psycopg 3
- JWT authentication and Argon2 password hashing

## Setup
Run from the backend directory:
```bash
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
pytest -q
```

Configure database and JWT settings in backend/.env using backend/.env.example.

## API documentation
Start the server and visit /docs.
