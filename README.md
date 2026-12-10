# AutoCare360

## Run the account-backed app

In a PowerShell terminal at the project root, set up the Django API:

```powershell
python -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
$env:DJANGO_DEBUG = '1'
.\.venv\Scripts\python.exe backend\manage.py migrate
.\.venv\Scripts\python.exe backend\manage.py runserver 127.0.0.1:8000
```

In a second terminal, start React:

```powershell
# Use Node.js 22.12 or newer on the current LTS line, or Node.js 24.
npm ci
npm run dev
```

Create an account with a sign-in name and password, add a vehicle, and open Maintenance to record a service. This mode uses SQLite by default for local development. To use MySQL, install `backend/requirements-mysql.txt` and set `MYSQL_DATABASE`, `MYSQL_USER`, and `MYSQL_PASSWORD` before running migrations. The MySQL server and empty database must already exist. Optional `MYSQL_HOST` and `MYSQL_PORT` default to `127.0.0.1` and `3306`. Set `DJANGO_SECRET_KEY` and leave debug off outside local development. Serve the built frontend and `/api/` on the same origin.

Signed-in users can open all existing modules. Django saves vehicles, maintenance, plate checks, rental bookings, incident logs, odometer projections, and invoice checks to the account. The dashboard exports vehicle and maintenance records as CSV. The earlier modules that use browser histories continue to store them under the signed-in name. To use the original demo data, set `VITE_ACCOUNT_MODE=false` before starting Vite. The five new workflows require an account and a saved vehicle. Plate and invoice checks use manual entry, the digital twin projects odometer readings, and emergency alerts log incidents locally in the account. Each account starts with an empty garage. Previous browser records remain in demo mode and require a separate import workflow.

Run the API check with `python backend/manage.py test garage` in the configured Python environment. The test covers JWT registration and refresh, duplicate vehicle validation, maintenance updates, and isolation between accounts.

## React and Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
