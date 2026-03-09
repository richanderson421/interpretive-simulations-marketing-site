# Interpretive Simulations Marketing Site Prototype

This repository contains a conversion-focused static marketing website prototype designed from Interpretive's public content.  
It is ready for GitHub commit/push and Vercel deployment.

## Project Files

- `index.html` - full marketing page structure and content
- `styles.css` - visual system, responsive layout, animation states
- `app.js` - product catalog rendering, filters, reveal animation, form behavior
- `vercel.json` - static hosting configuration and basic security headers

## Local Preview

Open `index.html` directly in a browser, or serve from this directory:

```powershell
python -m http.server 8000
```

Then visit `http://localhost:8000`.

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

- Demo form currently runs as a front-end prototype and does not submit to a backend endpoint.
- Replace placeholder instructor quotes with approved customer references before production launch.
