# ReferConnect

A responsive MERN-style referral workspace for exploring entry-level jobs, posting openings, requesting referrals, and tracking their progress.

## Current scope

This source is a **local development prototype**. It includes a React interface, Express APIs, Mongoose models, Socket.IO updates, and role-specific workspace views. The workspace selector is a demo identity picker. Password-based login, JWT authentication, and access controls are not implemented. All workspace data is available to the local API client. Do not deploy this version publicly or enter real personal information or resumes.

## Run locally

Requirements are Node.js 20 or newer and npm. MongoDB is optional for the temporary demo mode.

~~~powershell
npm install
npm run dev
~~~

Open http://127.0.0.1:5173/ . The API runs at http://127.0.0.1:5000/ . Without a database connection, sample data is held in memory and resets when the API restarts.

Use **Log in** to choose a sample seeker account. Open **Browse referrals**, choose a listing, complete your details and attach a sample PDF resume. The request appears in the admin dashboard with the listing, candidate details and resume. Open `/admin-login` to choose the sample admin account, then visit the dashboard. The example company listings are fictional demonstrations and do not represent confirmed openings or referral partnerships.

## MongoDB persistence

Start a local MongoDB instance or supply your own MongoDB connection URI. Copy the example environment file and edit its values.

~~~powershell
Copy-Item backend/.env.example backend/.env
npm run dev
~~~

The example points to a local database and enables sample seeding when the database has no users. Set DEMO_MODE=false to start without automatic sample seeding. To seed an empty database explicitly, run `npm run seed` with MONGODB_URI configured.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend and API together |
| `npm run build` | Build the frontend |
| `npm run start` | Start the API |
| `npm run seed` | Populate an empty MongoDB database with sample records |
| `npm test` | Run the API workflow test using temporary data |

## Folder structure

~~~text
frontend/
  src/
    components.jsx    Shared navigation, cards and search
    context.jsx       API state, workspace selection and live updates
    home.jsx          Landing page
    pages.jsx         Search, details, registration and information pages
    workspace.jsx     Role-specific dashboards and workspace tools
    styles.css        Responsive styling and Tailwind setup
    main.jsx          Application routes
backend/
  src/
    app.js            REST endpoints and workflow operations
    store.js          Mongoose models and temporary development store
    server.js         API and Socket.IO entry point
    seed-data.js      Sample users and jobs
    seed.js           MongoDB seed command
    workflow.test.js  API workflow test
  .env.example        Environment settings
legacy-stillwood/      Previous unrelated website, preserved separately
~~~

## Verification

The frontend build and API workflow test passed. The workflow test covers search, referral creation and status updates, bookmarks, duplicate requests, and notifications using the temporary store. MongoDB persistence requires a running MongoDB instance and was not verified in this environment.

## Free public showcase

The separate static showcase provides a browser-only walkthrough with sample data. It does not connect to the local backend. Changes reset on refresh.

~~~powershell
npm run dev:showcase
npm run build:showcase
~~~

See [DEPLOY-SHOWCASE.md](DEPLOY-SHOWCASE.md) for Render Static Site settings. The repository also includes a Render Blueprint in `render.yaml`.
