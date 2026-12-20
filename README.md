# George Digital — Lead Capture Page (Vercel + Google Sheets)

A fast, zero-cost lead-capture page that collects **First Name, Email, and Student/Client role**, saves every signup into **Google Sheets**, emails the **Phase 0–10 Offline POS Prompt Pack** automatically from your Gmail, and unlocks an **instant on-screen download** so viral traffic never gets blocked.

---

## Step 1: Set Up Google Sheets (2 Minutes)

1. Go to [sheets.google.com](https://sheets.google.com) and create a new spreadsheet named **`George Digital Leads`**.
2. In Row 1, enter these 5 column headers:
   - `A1`: `Timestamp`
   - `B1`: `First Name`
   - `C1`: `Email`
   - `D1`: `Role`
   - `E1`: `Source`
3. Click **Extensions → Apps Script**.
4. Delete the default `myFunction` code and paste everything from [`GOOGLE_APPS_SCRIPT.js`](./GOOGLE_APPS_SCRIPT.js).
5. Click **Deploy → New deployment**:
   - **Select type:** `Web app`
   - **Execute as:** `Me`
   - **Who has access:** `Anyone`
6. Click **Deploy**, grant permissions when Google asks, and **copy the Web App URL** (it ends in `/exec`).

---

## Step 2: Deploy to Vercel (2 Minutes)

1. Push your repository to GitHub.
2. Go to [vercel.com/new](https://vercel.com/new) and import your repository.
3. Under **Root Directory**, click **Edit** and select **`lead-page`**.
4. Under **Environment Variables**, add:
   - `GOOGLE_SHEETS_WEBHOOK_URL` = *(the `/exec` URL from Step 1)*
   - `VITE_CONTACT_URL` *(optional)* = your WhatsApp or booking link (e.g. `https://wa.me/234...`)
   - `VITE_PROMPT_DOWNLOAD_URL` *(optional)* = leave blank to serve the bundled `/Offline-First-POS-Prompt-Pack.docx`, or paste a Google Drive link.
5. Click **Deploy**.
6. *(Optional)* Copy your new Vercel URL (`https://your-site.vercel.app/Offline-First-POS-Prompt-Pack.docx`) back into `PROMPT_LINK` in your Google Apps Script and redeploy so the emailed link points straight to your live Vercel download.

---

## Tracking Different YouTube Videos Automatically

Use the same Vercel URL across all your future videos by adding `?source=...`:
- POS Video: `https://your-site.vercel.app/?source=pos-video`
- Hospital Video: `https://your-site.vercel.app/?source=hospital-video`

Every signup will automatically log which video brought them in Column E (`Source`)!
