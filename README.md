# fullPortal

fullPortal is a multi-platform digital wallet project with three main parts:

- A Django backend for APIs, authentication, and core business logic
- A Vite + React web frontend
- An Expo / React Native mobile app

The repository is organized to support local development, integration testing, and future deployment work from a single codebase.

## Repository Layout

- `backend2/` - Django project and apps
- `frontend/` - Web client built with Vite, React, and TypeScript
- `holderapp/` - Mobile app built with Expo and React Native
- `test_integration/` - Integration test environment
- `doc/` and `frontend/doc/` - Architecture and project notes
- `docs/` - System architecture, portal descriptions, and flow documentation
- `docs/API_SOURCE_OF_TRUTH.md` - OpenAPI contract workflow and schema generation

## Requirements

- Python 3.9 or newer
- Node.js 16 or newer
- npm or pnpm
- Git

## Backend Setup

1. Create and activate a virtual environment:

```bash
python -m venv .venv
source .venv/bin/activate
```

2. Install backend dependencies:

```bash
pip install -r backend2/requirements.txt
```

3. Run migrations and start the backend:

```bash
cd backend2
python manage.py migrate
python manage.py runserver
```

If you need an admin account, create one with:

```bash
python manage.py createsuperuser
```

## Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Useful frontend scripts are defined in `frontend/package.json`:

- `npm run dev` - start the development server
- `npm run build` - create a production build
- `npm run lint` - run ESLint
- `npm run preview` - preview the production build

## Mobile App Setup

```bash
cd holderapp
npm install
npm run start
```

Additional mobile scripts in `holderapp/package.json`:

- `npm run android`
- `npm run ios`
- `npm run web`
- `npm run lint`

## Testing

- Backend tests:

```bash
cd backend2
python manage.py test
```

- Frontend lint/build checks:

```bash
cd frontend
npm run lint
npm run build
```

- Mobile lint checks:

```bash
cd holderapp
npm run lint
```

## Environment Variables

Common variables you may want to configure:

- `DJANGO_SECRET_KEY` - Django secret key
- `DJANGO_SETTINGS_MODULE` - Django settings module
- `DEBUG` - enable or disable debug mode
- `DATABASE_URL` - production database connection string
- `FRONTEND_API_URL` - API base URL used by the frontend

Store secrets outside source control and use a local `.env` file for development.

## Development Notes

- The backend includes a local SQLite database for convenience during development.
- Keep migrations committed and reviewed with code changes.
- Follow the existing `serializers`, `services`, and `views` structure inside Django apps.
- Check each subproject's package file before adding new scripts or tooling.

## Contributing

1. Create a feature branch.
2. Make your changes.
3. Run the relevant tests or checks.
4. Open a pull request with a clear summary of the change.

## License

Add the appropriate license information for your project here.
