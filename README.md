# Ananda Maithreya Central College — Official Website & Live Admin CMS

**Address:** Dehigasthalawa, Balangoda, Rathnapura, Sri Lanka  
**Theme:** Royal Velvet Maroon & Gold with Dynamic Falling Petals Animation

## Folder Structure
- `index.html` — Public Member Website (all 7 tabs, bottom dock + top-left 3-line drawer, Polaroid Memory Wall, Leaflet Map, Admin switch)
- `admin.html` — Direct Admin Login & Live CMS Portal
- `assets/` — School Crest (`amcc-logo.png`) & Campus Photography
- `backend/Code.gs` — Google Apps Script backend for **Google Sheets + Google Drive** (unlimited photo storage & worldwide live sync)

## Default Admin Login
- **Username:** `admin`
- **Password:** `amcc2026`  
*(You can change these anytime in Admin Panel → Google Sheets & Sync)*

## Quick GitHub Pages Deployment (2 Minutes)
1. Create a new public repository on GitHub (e.g., `amcc-school-website`).
2. Upload all files from this ZIP (`index.html`, `admin.html`, `assets/`, `backend/`, `README.md`) to the root of the repository.
3. Go to **Settings → Pages → Branch: `main` / `/ (root)` → Save**.
4. Your live website will be available at `https://<your-username>.github.io/amcc-school-website/` and Admin at `.../admin.html`.

## Connecting Google Sheets + Google Drive (Unlimited Photos & Global Live Sync)
1. Open [Google Sheets](https://sheets.new) and create a sheet named `AMCC Website Database`.
2. Click **Extensions → Apps Script**.
3. Copy and paste the full code from `backend/Code.gs` into the editor and save.
4. Click **Deploy → New deployment → Select type: Web app**.
   - **Execute as:** Me
   - **Who has access:** Anyone
5. Click **Deploy**, authorize permissions, and copy the **Web App URL** (`https://script.google.com/macros/s/.../exec`).
6. Open your website's **Admin Panel → Google Sheets & Sync**, paste the URL, and click **Save Settings**.
7. Every edit, teacher update, anthem change, and bulk photo upload now saves directly to your Google Sheet & Google Drive and appears live for all visitors!
