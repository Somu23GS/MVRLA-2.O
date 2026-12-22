# MVRLA-AI · v9.1 — Web Install (mobile + laptop, app లా ఓపెన్)

**App:** `index.html` (v9.1) · **New files:** `manifest.webmanifest`, `sw.js`, 6 icons
**Status:** Chrome installability check → **0 errors** · Service worker active · **offline లో కూడా ఓపెన్ అవుతుంది**

---

## 1. ఏం add చేశాను

| ఫైల్ | పని |
|---|---|
| `manifest.webmanifest` | app పేరు, icon, `display: standalone` (browser bar లేకుండా own window), theme colour, 3 shortcuts (Search / Lens / Admin) |
| `sw.js` | service worker — app shell cache (offline), live data network-first + cache fallback, Drive images & fonts cache |
| `icon-192 / 512 / maskable-192 / maskable-512` | Android home screen + desktop icons (maskable కూడా, ఏ shape లోనైనా కత్తిరించబడదు) |
| `apple-touch-icon.png` (180) | iPhone / iPad home screen icon |
| `favicon-64.png` + `favicon.ico` | browser tab icon |

## 2. App లో install UI (అందరికీ — settings కాదు)

* **Header లో `⤓ INSTALL` button** — browser install-ready అయినప్పుడు (Chrome/Edge) మాత్రమే కనిపిస్తుంది; ఒక్క నొక్కుడుకి native install dialog.
* **క్రింద floating banner** — “Install MVRLA app · Install / Later” (Later నొక్కితే మళ్ళీ రాదు).
* **Install sheet** (footer లో `⤓ Install app` pill ఎప్పుడూ ఉంటుంది) — Android / iPhone / Laptop steps + **Copy link** button.
* Install అయిన తరవాత (`display-mode: standalone`) ఈ buttons తమంతట తాము మాయమవుతాయి.
* `file://` నుంచి తెరిస్తే “install కి web link కావాలి” అని స్పష్టంగా చెబుతుంది.

## 3. Install ఎలా చేయాలి

**📱 Android (Chrome):** link తెరవండి → header లో **INSTALL** లేదా ⋮ menu → *Install app*. Home screen లో icon వస్తుంది, browser bar లేకుండా ఓపెన్ అవుతుంది.

**🍎 iPhone / iPad (Safari):** link తెరవండి → Share ⬆ → *Add to Home Screen* → Add.

**💻 Laptop (Windows / Mac · Chrome / Edge):** link తెరవండి → address bar లో **⊕ install icon** లేదా header లో **INSTALL** → Install. ఇకపై **link click చేస్తే app window లో** (browser tabs లేకుండా) తెరుచుకుంటుంది — Start menu / Applications లో కూడా ఉంటుంది.

## 4. Hosting checklist (ముఖ్యం!)

Install పనిచేయాలంటే **అన్ని ఫైల్స్ ఒకే folder లో + https లింక్** ఉండాలి:

```
index.html
manifest.webmanifest
sw.js
icon-192.png  icon-512.png
icon-maskable-192.png  icon-maskable-512.png
apple-touch-icon.png  favicon-64.png  favicon.ico
```

* ✅ GitHub Pages · Netlify (drop) · Cloudflare Pages · Firebase Hosting · ఏ https static host అయినా.
* ⚠️ **Google Apps Script** HtmlService లో ఈ HTML ను ఇన్‌సెర్ట్ చేస్తే service worker రన్ అవ్వదు (sandbox iframe) → install option రాదు. అలాంటప్పుడు UI మాత్రం పనిచేస్తుంది; install కావాలంటే పై static host లో పెట్టి, data API మాత్రమే Apps Script లో ఉంచండి (అది ఇప్పటికే `APP_SCRIPT_URL` లో ఉంది).
* ⚠️ `file://` నుంచి (double-click చేసి) తెరిస్తే install రాదు — సాధారణం.

## 5. Offline ఎలా పనిచేస్తుంది

* మొదటిసారి తెరిచాక shell (HTML + icons + fonts) cache అవుతుంది → ఇంటర్నెట్ లేకపోయినా app ఓపెన్ అవుతుంది, last synced data `mvrla_cache` నుంచి చూపిస్తుంది.
* Online వచ్చాక Google Sheet data auto sync (network-first) — పాత cache ను వెంటనే వదిలేస్తుంది.

## 6. Test results

| Test | Result |
|---|---|
| `.tmp/test_v91_install.py` | manifest 200 + 5 icons + 3 shortcuts · SW active · 9 files cached · offline reload OK · 0 page errors |
| `.tmp/test_v91_installability.py` (Chrome CDP) | `installabilityErrors: []` ✅ (install అవ్వడానికి అర్హత ఉంది) |
| `.tmp/test_v9_admin.py` (file:// కూడా) | admin gating, settings, QR, CSV, print — అన్నీ pass, 0 errors |
| `.tmp/test_smoke.py` | Material Lens engine intact (99%) |

## 7. Screenshots

`v9_app_laptop.png` (laptop — INSTALL button) · `v9_app_mobile.png` · `v9_install_banner.png` · `v9_install_sheet.png`
