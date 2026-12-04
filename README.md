# PayPalinator frontend

Static frontend intended for GitHub Pages (or any static host).

## Files
- `index.html` — login and license registration page
- `app.html` — original interactive app UI, protected by a server session check
- `css/` — login styles and the original app's styles split into numbered files
- `js/` — API config and authentication guard
- `js/legacy/` — original app scripts, kept in separate files and original order
- `assets/` — simple local logo placeholders; replace with your own approved brand assets

## Configure
Edit `js/config.js` and set `API_BASE_URL` to your deployed backend URL.

## Deploy
Upload the contents of this `frontend` folder to a GitHub repository and enable GitHub Pages.
The backend must be deployed separately and allow your exact Pages origin in its CORS setting.

The original PayPalinator screen is a UI/demo prototype. Its balance, card and transfer flows are client-side demo interactions and do not process real payments or connect to PayPal.
