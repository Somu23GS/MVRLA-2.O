# MVRLA-AI · v9.0 — Admin-only Settings + QR + bug fixes

**File:** `index.html` (236 KB → 276 KB) · version strings now `9.0` · lens engine untouched (still v8.0, `v80_` cache).

---

## 1. Admin gating (మీరు అడిగినది)

| | Normal user (లాగిన్ కాకుండా) | After admin ID (`100561611`) |
|---|---|---|
| Admin login button | ✅ కనిపిస్తుంది | ✅ |
| **Settings** (gear) button | ❌ కనిపించదు | ✅ |
| ⚡ Fast toggle button | ❌ కనిపించదు (setting గా మారింది) | ✅ |
| QR code · CSV · Print · WhatsApp · toggles | ❌ పూర్తిగా బ్లాక్ | ✅ |
| Material Lens (📸) | ❌ | ✅ |

* `isAdmin()` = `adminOK` **లేదా** `localStorage.mvrla_admin === '1'` — ఒకే ఒక గేట్.
* `requireAdmin()` — ప్రతి admin action మొదట ఇది దాటాలి; కాకపోతే `"Admin login required"` toast + Admin login drawer తెరుచుకుంటుంది.
* `syncAdminUI()` — `body.is-admin` class, `#setBtn`, `#setWho`, fast toggle state అన్నీ ఒకేచోట sync అవుతాయి.
* `adminRestore()` — reload తరవాత కూడా admin state గుర్తుపెట్టుకుంటుంది (మొదట localStorage flag ఉన్నా `adminOK` false గా ఉండి "Verify admin ID first" వచ్చే bug పోయింది).
* **Lock admin** row → `clearAdminFlag()` → settings మళ్ళీ కనిపించవు, Lens FAB కూడా మాయమవుతుంది.

## 2. Admin Settings sheet (8 options)

1. **QR code** — part QR sticker (offline encoder, no internet needed)
2. **Export CSV** — current search list (లేదా మొత్తం catalogue), Excel-friendly BOM
3. **Print report** — print / save as PDF (print feature మీరు చెప్పినట్టు ఉంచాము)
4. **WhatsApp share** — top result నేరుగా WhatsApp కి (direct, no sheet)
5. **Fast mode** — toggle (state ఇక్కడే కనిపిస్తుంది)
6. **Material Lens** — photo search
7. **Admin dashboard** — photos / location / users
8. **Lock admin**

## 3. QR code — fully offline

* `qrMatrix(text, 'M')` — byte mode, versions 1–20, ECC L/M/Q/H, Reed–Solomon (GF-256), all 8 masks with penalty scoring.
* **Verified:** 104/104 matrices decoded by `zxing-cpp` (independent decoder), correct ECL (`M`) for every mask 1–8, plus a real screenshot of the app decoded back to the exact part text.
* QR content: `MVRLA-AI · Amara Raja / Part / Name / Machine / Location / Qty / Price`.
* Buttons: **Print QR** (210 px sticker page) · **WhatsApp**.
* Part box లో part number, name, machine, location, category — ఏది టైప్ చేసినా part దొరుకుతుంది; Enter నొక్కితే QR మారిపోతుంది.

## 4. Bugs fixed ("lacks")

1. **`ReferenceError: imgFallback is not defined`** — `#fsImg` పై ఉన్న inline `onerror` parser ఇంకా body చదువుతుండగానే fire అయ్యేది, helper అప్పుడు define అవ్వలేదు. → inline handler తీసేసి `openFs()` లో attach చేశాము. ఇప్పుడు page load లో **0 pageerror**.
2. Admin state reload తరవాత పోయేది → `adminRestore()`.
3. Admin ఇప్పటికే verify అయినా, Admin drawer తెరిస్తే మళ్ళీ ID అడిగేది → ఇప్పుడు నేరుగా dashboard.
4. Print CSS: `body>*{display:none}` వల్ల `.app` wrapper లో ఉన్న header అయినా print లో వచ్చేసేది → `visibility` trick కి మార్చాము; ఇప్పుడు report మాత్రమే print అవుతుంది.
5. Settings row లో title + subtitle ఒకే లైన్ లో కలిసిపోయే layout bug → `display:block`.
6. Esc key order: QR → Settings → Lens compare → Lens results → full-image → Admin drawer → detail drawer.
7. Print పెద్ద list కి 300 rows కి cap, CSV కి full list — slow phones లో hang అవ్వదు.

## 5. Tests (all green)

* `.tmp/test_v9_admin.py` — gating, settings, QR, CSV download, Esc, reload, lock, print, Enter key → **0 pageerrors**.
* `.tmp/test_v9_header.py` — 360 / 412 / 820 px: non-admin కి Admin button మాత్రమే, admin కి Settings + Fast, overflow లేదు.
* `.tmp/test_v9_print.py` — print preview 8 rows, header hidden, QR print page.
* `.tmp/test_smoke.py` — v8 lens engine intact (self-match 99%, 8/8 functions, `v80_` cache).

## 6. Screenshots

`v9_admin_settings.png` · `v9_qr.png` · `v9_print.png` · `v9_home_nonadmin.png` · `v9_header_admin.png` · `v9_header_nonadmin.png`

## 7. Backups

`.tmp/index_v8_backup.html` (అసలు v8) · `.tmp/index_v8_backup2.html` (v9 patch కి ముందు).
