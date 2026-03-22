# Cloud Share application

This is a lightweight, private file-sharing that allows you to upload files or entire folders, secure them with a generated password, and set a "Time to Live" (TTL) after which the files are permanently deleted.

---

## 🚀 Features

* **Folder Support:** Upload entire directory structures using `webkitdirectory`.
* **3GB Limits:** Supports massive uploads up to 3GB (customizable).
* **Automatic Cleanup:** Integrated `node-cron` scheduler deletes expired files automatically.
* **Zero External DB:** Uses a local JSON metadata.
* **Smart Lifecycle:** The cleanup task starts on application boot via Next.js `instrumentation`.

---

## 🛠️ Tech Stack

* **Framework:** Next.js 14+ (App Router)
* **Language:** TypeScript
* **Storage:** Local Filesystem (Node `fs`)
* **Utilities:** `adm-zip`, `node-cron`, `uuid`.

---

## 📦 Installation

1. Clone the repository

2. Install dependencies:
   `npm install`

3. Prepare storage directories:
   `mkdir uploads`
   `touch metadata.json`

---

## 🏃 Running the App

### Development
`npm run dev`

### Production
`npm run build`
`npm start`

---

---

## 📂 Project Structure

* `/app` - Next.js pages and API routes.
* `/app/page.module.css` - Scoped styles for the main interface.
* `/src/assets` - Static assets like the Spray Share logo.
* `/lib/cleanup.ts` - The `node-cron` logic for file expiration.
* `instrumentation.ts` - Handles the background task initialization on startup.
* `metadata.json` - Local database tracking file paths and expiry timestamps.

---

## 🛡️ Security Note
Passwords are generated using base-36 strings—sufficient for casual sharing, but consider a more robust crypto implementation for high-security environments.

---
