<<<<<<< HEAD
digital wallet
=======
# fullPortal

fullPortal is a monorepo that contains a Django-based backend, a Vite + React web frontend, and a mobile "holder" app. It is organized to support development, testing, and integration across all three platforms.

Contents
- [backend2](backend2) — Django project (APIs, auth, services)
- [frontend](frontend) — Web client (Vite + React + TypeScript)
- [holderapp](holderapp) — Mobile app (React Native / Expo style)
- [test_integration](test_integration) — Integration test environment

Key goals
- Provide a single repository for backend, web, and mobile development.
- Keep development setup simple (SQLite for local backend).
- Maintain clear boundaries between services (serializers, services, views).

Prerequisites
- Python 3.9+ (backend)
- Node.js 16+ and npm or pnpm (frontend, holderapp)
- Git

Quickstart — Backend (development)
1. Create and activate a virtual environment:

```bash
python -m venv .venv
source .venv/bin/activate
```
2. Install Python dependencies:

```bash
pip install -r backend2/requirements.txt
```
3. Configure environment variables (recommended):

```bash
export DJANGO_SETTINGS_MODULE=digital_wallet.settings
export DJANGO_SECRET_KEY='dev-secret'  # use a secure value in non-dev
```
4. Run migrations and start the development server:

```bash
cd backend2
python manage.py migrate
python manage.py createsuperuser  # optional
python manage.py runserver
```

Notes
- A `db.sqlite3` file is present for local development. For production, configure `DATABASE_URL` or your preferred DB.

Quickstart — Frontend (development)
1. Install dependencies and run the dev server:

```bash
cd frontend
npm install
npm run dev
```

See `frontend/package.json` for available scripts (build, lint, test).

Quickstart — Holder Mobile App (development)
1. Install dependencies and run per the app scripts:

```bash
cd holderapp
npm install
# Example: npm run start
```

Running tests
- Backend tests (Django):

```bash
cd backend2
python manage.py test
```
- Frontend tests: see `frontend/package.json` (if tests are configured):

```bash
cd frontend
npm test
```

Environment variables (common)
- `DJANGO_SECRET_KEY` — Django secret key (required for production)
- `DATABASE_URL` — Optional production DB URL
- `DEBUG` — `0` or `1`
- `FRONTEND_API_URL` — API base URL used by frontend in non-dev setups

Development tips
- Keep migrations in source control and review them in PRs.
- Use virtual environments for Python work and lock Node versions with an `.nvmrc` or similar.
- Follow existing app patterns: `serializers`, `services`, and `views` directories inside Django apps.

Contributing
- Fork the repo, create a feature branch, add tests where appropriate, and open a pull request with a clear description.

License
- MIT (update to your organisation's preferred license)

Maintainers / Contact
- Add project maintainer contact information here.

Further work
- I can add: Docker development scripts, CI configuration, example `.env` files, or an expanded developer onboarding guide. Tell me which you'd like next.
>>>>>>> 068ac86 (added readme)
