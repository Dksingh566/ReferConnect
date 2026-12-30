# Render static showcase settings

Use a Render **Static Site** connected to this repository.

- Root directory: repository root
- Build command: `npm ci && npm run build:showcase`
- Publish directory: `frontend/dist`
- Rewrite: `/*` to `/index.html`
- No database or environment variables are required.

The showcase runs on sample data in the visitor's browser. Changes reset on refresh and messages are not sent. It does not connect to the backend. The included render.yaml describes these settings for a Render Blueprint.

Render provides an onrender.com address. Free static sites use shared bandwidth and build allowances. Review the current limits in the [Render documentation](https://render.com/docs/free).

The local full-stack application remains available with `npm run dev`. The local backend is a prototype with demo identities and should not be publicly deployed.
