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

## Creating logins
- Admin: `python -m scripts.create_admin`
- Security guard: in the app, open Admin → Security Guards and use the key
  icon on a guard's row, or run `python -m scripts.create_guard`.
- Resident: residents request an account from the login page and an admin
  approves it under Registration Requests. An admin can also use the key icon
  on Admin → Residents.

Guards sign in with the **Security Guard** option on the login page. Marking
a guard inactive blocks their login.
