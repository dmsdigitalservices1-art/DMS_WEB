# DMS_WEB — DMS Digital Marketing Services & Academy

> **Create. Captivate. Convert.**

Responsive, mobile-first website and Admin Panel for **DMS Digital Marketing Services & Academy**, hosted on **Vercel** and powered by a **Google Sheets + Google Apps Script** backend (100% free hosting and database).

- **Live Website:** https://dms-digital-academy.vercel.app
- **Admin Panel:** https://dms-digital-academy.vercel.app/admin
- **GitHub Repository:** https://github.com/dmsdigitalservices1-art/DMS_WEB

---

## Features

### Public Website (`index.html`)
- **Brand Theme:** Black (`#000000`) background, crisp white typography (`Outfit`), and orange gradient (`#FF6A00` → `#FFB000`) accents with the DMS banner logo.
- **Agency Showcase:** Hero section with quick search, About & Mission stats, 5 Core Brand Pillars (*Digital, Advertising, Storytelling, Marketing, Opportunities*), 6 Agency Solutions, 4-step Work Process, Portfolio, Team (**D — DEAL**, **M — MOCKUP**, **S — SALES**), and Project Inquiry contact form.
- **Free Study Materials (`#materials`):** Real-time keyword search and dropdown filters by **Class**, **Subject**, and **Type**, displaying title, description, badges, date, and direct **Download** buttons for Google Drive / Google Docs links.
- **Icon-Only Footer:** Direct clickable icons for Email, Instagram, and YouTube without displaying raw addresses.

### Admin Panel (`admin.html`)
- **Server-Verified Login:** Password is checked on the Google Apps Script server with brute-force lockout and 2-hour session tokens (`sessionStorage`). **No password or secret is ever stored in website code.**
- **Full CRUD Management:** Add, search, edit, and delete study materials synced live to Google Sheets.
- **Strict Link Validation:** Only `https://drive.google.com/...` and `https://docs.google.com/...` URLs are accepted.
- **Safe Deletion:** Confirmation modal before removing any material, with clear success and error alerts.

---

## Project Structure

```text
DMS/
├── index.html             # Public website (agency sections + study materials + footer)
├── admin.html             # Admin Panel (server-checked login + material CRUD)
├── css/
│   └── styles.css         # Mobile-first black, white & orange gradient stylesheet
├── js/
│   ├── banner-data.js     # Embedded DMS banner logo data URI
│   ├── config.js          # Google Apps Script Web App URL configuration
│   ├── utils.js           # Shared URL validation, HTML escaping & API helpers
│   ├── app.js             # Public navigation, search, filters & Google Sheet loader
│   └── admin.js           # Admin authentication, CRUD form & delete confirmation modal
├── assets/
│   └── dms-banner.jpg     # Source DMS banner logo image
├── apps-script/
│   └── Code.gs            # Google Apps Script backend (deploy inside Google Sheets)
├── vercel.json            # Clean URLs & security headers for Vercel
└── .vercelignore          # Keeps backend scripts/docs out of static Vercel builds
```

---

## Backend Setup (Google Sheets + Apps Script)

1. Open [Google Sheets](https://sheets.google.com) and create a **Blank spreadsheet** (e.g. **DMS Study Materials**).
2. Click **Extensions → Apps Script**.
3. Replace the default code in `Code.gs` with the contents of `apps-script/Code.gs` and save (`Ctrl + S`).
4. In **Project Settings → Script Properties**, add:
   - **Property:** `ADMIN_PASSWORD`
   - **Value:** *(your strong admin password)*
5. Click **Deploy → New deployment → Web app**:
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Authorize the script when prompted and copy the **Web app URL** (`https://script.google.com/macros/s/.../exec`).
7. Paste that URL into `js/config.js` as `APPS_SCRIPT_URL` (never put `ADMIN_PASSWORD` in `js/config.js` or any frontend file).

---

## Deploying to Vercel

1. Import `dmsdigitalservices1-art/DMS_WEB` in [Vercel](https://vercel.com) (Framework Preset: **Other**, no build step required).
2. Ensure **Deployment Protection → Vercel Authentication** is turned **off** if you want public visitors (such as from your Instagram bio) to view the site without signing in to Vercel.
3. Every push to `main` automatically deploys to production (`https://dms-digital-academy.vercel.app`).

---

## Using the Admin Panel

1. Visit `/admin` (or click **Admin** in the navbar).
2. Sign in with your `ADMIN_PASSWORD` stored in Google Apps Script Script Properties.
3. Add, edit, or delete study materials using `https://drive.google.com/...` or `https://docs.google.com/...` links.
   - Make sure each shared file in Google Drive / Google Docs is set to **Anyone with the link → Viewer** so students can open and download it.
