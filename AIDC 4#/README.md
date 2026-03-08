# The Smart Sentinel – Digital Identity & Session Manager

This is a **browser-only student portal** that manages digital identities and monitors live session activity using **HTML5, CSS3, and vanilla JavaScript**. All data is stored **entirely in LocalStorage** — no backend server or external database.

## Features

- **Dual-role authentication**
  - Preloaded Admin credentials (stored in LocalStorage on first load).
  - Automatically generated Student credentials when an Admin registers a new student.
- **Administrative module**
  - Secure student registration form (name, unique ID, course, and optional profile image).
  - Instant Smart Digital ID Card with:
    - Issued date and an **expiry exactly 365 days** from registration.
    - Embedded **machine‑readable QR code** containing the student's identity payload.
  - Activity Monitoring dashboard:
    - Shows each student's login time, logout time, and exact session duration.
- **Student module**
  - Student login using system‑generated credentials.
  - Live, ticking session timer.
  - Presence detection via mouse and keyboard activity:
    - After **2 minutes of inactivity**, a visual warning banner appears.
    - If there is still no activity during the grace period, the system automatically ends the session and logs the final duration.

## Technology

- **Frontend**: HTML5, CSS3 (custom luxury/animated UI, no build step required).
- **Logic**: Vanilla JavaScript (no frameworks).
- **Storage**: `window.localStorage` only.
- **CDN Libraries**:
  - Font Awesome (icons).
  - `qrcodejs` for generating QR codes on the Smart ID card.

## Running the project

Simply open `index.html` in a modern browser (Chrome/Edge/Firefox). All logic runs in the browser and persists data in LocalStorage.

### Default Admin credentials

- **Username**: `admin@sentinel`
- **Password**: `Sentinel#2026`

These are automatically created and saved to LocalStorage on the first load. You can change them directly in `app.js` if required.

