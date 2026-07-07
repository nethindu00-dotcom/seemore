# Ceyline Badminton Registration - React app

Two registration forms (Team Event and Individual Event) as routes in one
React app: `/team` and `/individual`. Both talk to your existing Cloudflare
Worker, which is the only thing holding the real secrets (JSONBin key and
the organizer admin password) - nothing sensitive is ever in this codebase.

## Project structure
```
badminton-react/
├── index.html
├── package.json
├── vite.config.js
├── vercel.json
├── .env.example        <- copy this to .env locally, fill in your Worker URL
├── .gitignore           <- .env is ignored, never commit it
└── src/
    ├── main.jsx
    ├── App.jsx          <- routes: / , /team , /individual
    ├── styles.css
    ├── lib/api.js       <- the only file that reads the Worker URL
    ├── components/
    │   ├── TournamentHeader.jsx
    │   ├── ConfigWarning.jsx
    │   └── AdminPanel.jsx    <- reusable, password-gated organizer view
    └── pages/
        ├── Home.jsx
        ├── TeamRegistration.jsx
        └── IndividualRegistration.jsx
```

## Run it locally

1. Install dependencies:
   ```
   npm install
   ```

2. Copy the env template and fill in your real Worker URL:
   ```
   cp .env.example .env
   ```
   Then edit `.env`:
   ```
   VITE_WORKER_URL=https://your-worker-name.yoursubdomain.workers.dev
   ```

3. Start the dev server:
   ```
   npm run dev
   ```
   Visit the printed local URL, then click through to `/team` and `/individual`.

Note: Vite only exposes env vars prefixed with `VITE_` to the browser - that's
why the variable is named `VITE_WORKER_URL`, not just `WORKER_URL`.

## Deploy to Vercel

1. Push this project to a GitHub repo (`.env` won't come along - it's gitignored).

2. Go to vercel.com → New Project → import that repo. Vercel auto-detects
   Vite, no extra config needed - it reads `vercel.json` for the routing
   rewrites automatically.

3. Before deploying (or right after, then redeploy), add the environment
   variable:
   - Project → Settings → Environment Variables
   - Name: `VITE_WORKER_URL`
   - Value: your Cloudflare Worker URL
   - Apply to: Production (and Preview/Development if you want those to work too)

4. Deploy. Your two shareable links become:
   ```
   https://your-project.vercel.app/team
   https://your-project.vercel.app/individual
   ```

## Why the Worker URL is fine to expose, but the password isn't

`VITE_WORKER_URL` gets baked into the built JavaScript bundle at build time -
that's normal for any frontend env var, and it's fine here because the Worker
URL alone can't do anything. The actual protections are:

- **Submitting** a registration is intentionally open to anyone (it's the
  public form) - the Worker's `/submit` endpoint requires no password.
- **Reading** registrations requires the organizer password, which the Worker
  checks server-side against its own encrypted `ADMIN_PASSWORD` secret. A
  wrong or missing password gets a 401 with no data, no matter how the
  request is made - not just a UI gate.
- The JSONBin Master Key never leaves the Worker at all.

If you ever need to change the admin password or rotate the JSONBin key,
that's done entirely in Cloudflare (Worker → Settings → Variables and
Secrets) - no code or redeploy needed here.
