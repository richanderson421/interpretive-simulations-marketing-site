# Interpretive Simulations Marketing Site Prototype

This repository contains a conversion-focused static marketing website prototype designed from Interpretive's public content.  
It is ready for GitHub commit/push and Vercel deployment.

## Project Files

- `index.html` - full marketing page structure and content
- `styles.css` - visual system, responsive layout, animation states
- `app.js` - product catalog rendering, filters, reveal animation, form behavior
- `api/demo-request.js` - serverless lead endpoint for Sugar Market and Sugar CRM routing
- `vercel.json` - static hosting configuration and basic security headers

## Local Preview

Open `index.html` directly in a browser, or serve from this directory:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Sugar Market and Sugar CRM Integration

The demo form now submits to `/api/demo-request` and can forward leads to one or both downstream systems.

Set the following environment variables in Vercel Project Settings:

- `SUGAR_MARKET_ENDPOINT` - HTTPS endpoint to receive lead payloads in Sugar Market flow
- `SUGAR_MARKET_BEARER_TOKEN` - optional bearer token for Sugar Market endpoint auth
- `SUGAR_MARKET_AUTH_HEADER` - optional auth header name (default: `Authorization`)
- `SUGARCRM_ENDPOINT` - HTTPS endpoint to receive lead payloads in Sugar CRM flow
- `SUGARCRM_BEARER_TOKEN` - optional bearer token for Sugar CRM endpoint auth
- `SUGARCRM_AUTH_HEADER` - optional auth header name (default: `Authorization`)

Notes:

- At least one of `SUGAR_MARKET_ENDPOINT` or `SUGARCRM_ENDPOINT` must be set.
- The API route sends a JSON envelope with `source`, `submitted_at`, `lead`, and `meta`.
- UTM and click IDs are captured client-side and included in each lead payload.

## Commit to GitHub

```powershell
git init
git checkout -b main
git add .
git commit -m "Create conversion-focused marketing site for Interpretive simulations"
git remote add origin <your-github-repo-url>
git push -u origin main
```

## Deploy to Vercel

### Option 1: Vercel Git Integration (recommended)

1. Import the GitHub repository in Vercel.
2. Framework preset: `Other`.
3. Build command: leave blank.
4. Output directory: leave blank (root static files).
5. Deploy.

### Option 2: Vercel CLI

```powershell
npm i -g vercel
vercel
vercel --prod
```

## Notes

- Demo form posts through a serverless backend endpoint and can route into Sugar platforms.
- Replace placeholder instructor quotes with approved customer references before production launch.
