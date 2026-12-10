# Password Master – Secure Terminal

A client-side password security tool and education site: **React 19 + Vite 8 + Tailwind CSS**. Retro terminal look. Real crypto. Nothing about your passwords leaves the browser.

Live site: [checkself.site](https://checkself.site/)

---

## The four tabs

The app opens on **ANALYZE** and keeps the tab in the URL hash (`#analyze`, `#generate`, `#tools`, `#learn`), so a shared link opens the same view.

| Tab | Purpose |
|---|---|
| **ANALYZE** | One big analyzer with a letter grade, then the history and export panels |
| **GENERATE** | Password, passphrase, PIN and bulk generators |
| **TOOLS** | Vault, comparison, breach checks, policy tester, hash lab, 2FA tools, embed |
| **LEARN** | The 100-article security blog |

The boot sequence runs **once per browser session** (`sessionStorage`). Reloads go straight to the tool.

---

## ANALYZE

| Panel | What it does |
|---|---|
| **`[ analyzer.exe ]` (hero)** | Big input with show/copy, letter grade **A+ → F**, score /100, entropy, charset, crack time at an adjustable speed (1K/s → 100B/s), fix list, `TRY WEAK EXAMPLE`, `RANDOM 16` |
| **Offline common-password check** | Flags a password found in the top **9,999** leaked passwords, with its rank. No network call |
| **Top-20 check** | Instant flag for the 20 most common leaked passwords |
| **HIBP password check** | k-anonymity: only the first 5 characters of the SHA-1 hash are sent |
| **SHA-256 hash** | Live hash of the current input |
| **`[ entropy.waveform ]`** | 32-bar waveform driven by real-time entropy |
| **`[ entropy.history ]`** | Canvas chart of entropy bits across the session |
| **`[ similarity.monitor ]`** | Flags incremental patterns (`Admin1` → `Admin2`) against session history |
| **`[ result.card ]`** | Draws the grade, entropy and crack time to a **1200×630 PNG** for sharing. The password is never drawn |
| **`[ diagnostic.export ]`** | Downloads the full audit log as `.txt` |

Non-Latin input is supported: the charset estimate counts Cyrillic, Arabic/Urdu, Devanagari, CJK and other script pools, not only ASCII.

---

## GENERATE

| Panel | What it does |
|---|---|
| **`[ generator.elf ]`** | `crypto.getRandomValues()` with a strict guarantee that every selected class appears once. Length 8–64. Presets: LOGIN, EMAIL, WI-FI, BANKING, ROUTER. Unbiased `randomInt` (rejection sampling) |
| **`[ passphrase.gen ]`** | Diceware passphrases from the **7,776-word EFF list**. 3–8 words, five separators, capitalise option. Shows entropy (12.9 bits per word) and crack time |
| **`[ pin.gen ]`** | 4–12 digit PIN. Options: no repeated digits, no `123` / `987` runs. Shows keyspace |
| **`[ bulk.gen ]`** | 1–100 passwords in one click. Copy all, or download `.csv` |

---

## TOOLS

| Panel | What it does |
|---|---|
| **`[ vault.enc ]`** | Encrypted vault. **AES-GCM 256** with a **PBKDF2-SHA256** key (310,000 rounds) from your master password. Lock/unlock, add/delete/reveal, `.txt` and `.csv` export. Imports entries from the old base64 vault on first setup |
| **`[ comparison.matrix ]`** | Three passwords side by side: length, charset, entropy, crack time, strength bars, failure points |
| **`[ email.breach ]`** | Email breach lookup. Default route: the **official HIBP site** in a new tab (free and reliable) with a copy-email button. Advanced: point it at **your own proxy** that holds the HIBP key on the server. A free no-key lookup is offered as best effort |
| **`[ batch.audit ]`** | Paste up to **300** passwords, one per line. Gets a single health **grade**, plus weak / reused / common counts and a table. `.csv` export. Passwords are not shown in the table |
| **`[ policy.test ]`** | Match a site's rules (min/max length, character classes, no spaces, no repeats, no sequences) and see rule-by-rule pass/fail |
| **`[ hash.lab ]`** | MD5, SHA-1, SHA-256, SHA-512 of any text, plus a live **speed test** (200 hashes each) that shows why fast hashes are unsafe for passwords |
| **`[ totp.2fa ]`** | RFC 6238 TOTP widget with 30 s rotation and countdown |
| **`[ totp.import ]`** | Read an `otpauth://` link and show the live code, digits, period and issuer |
| **`[ dict.attack ]`** | Sandboxed wordlist simulation (100–100K lists), progress bar and live log |
| **`[ 2fa.quiz ]`** | Six-question 2FA safety quiz with a short explanation per answer |
| **`[ embed.widget ]`** | Copy-paste `<iframe>` snippet and a bookmarklet for other sites |

---

## LEARN

- **100 markdown articles** on passwords, breaches, phishing, privacy, 2FA and password managers
- Category filters: ALL / PASSWORDS / SECURITY / BREACHES / PHISHING / PRIVACY
- Search, reading time, per-post title and description
- Each post is a separate lazy chunk via `import.meta.glob`

---

## What leaves the browser

| Action | Data sent | Where |
|---|---|---|
| Password breach check | First 5 chars of the SHA-1 hash | `api.pwnedpasswords.com` |
| Email check via your proxy | Email | Your proxy, then `haveibeenpwned.com` |
| Email check with "TRY FREE" | Email only | `api.xposedornot.com` |
| Everything else | Nothing | Stays in the tab |

- No accounts, no analytics, no telemetry, no server storage of passwords.
- Fonts are loaded from Google Fonts.
- Passwords are analysed in memory only and cleared on `Escape` and on page unload.

### Email breach check: what works

HIBP **does not allow authenticated API calls from a browser**. The keyed endpoints send no CORS headers, so a page cannot call them, and a key pasted into a page would be exposed. This site therefore never asks for your HIBP key.

| Route | Reliable? | Notes |
|---|---|---|
| **CHECK ON HIBP SITE** (default) | Yes | Opens haveibeenpwned.com in a new tab. Free. Use the copy button to paste the email |
| **Your own proxy** (Advanced) | Yes, if you run it | A small server or Cloudflare Worker adds `hibp-api-key` and returns HIBP JSON for `?email=`. The key stays on the server |
| **TRY FREE** (no key) | No | `api.xposedornot.com` is often blocked by Cloudflare. Best effort only |

Proxy contract: `GET <proxy>?email=<address>` returns one of: HIBP JSON array, `{ "breaches": [...] }`, or `[]` / `404` for no breach. Error statuses: `401` / `403` = key rejected, `429` = rate limit.

There is no free, CORS-open, reliable email breach API, so the site does not pretend otherwise.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | React 19 + Vite 8 |
| Styling | Tailwind CSS 3 + custom CSS (CRT scanlines, neon glow, tabs, hero) |
| Icons | lucide-react |
| Crypto | Web Crypto API: `getRandomValues`, `subtle.digest`, AES-GCM, PBKDF2, HMAC |
| Navigation | React state + URL hash (no router dependency) |
| Blog | `import.meta.glob` lazy markdown |
| Data | Static wordlists fetched from `public/data` |
| Lint | ESLint + React Hooks plugin |

Vault format: `{ v: 2, iterations, salt, iv, data }` in `localStorage` under `_pm_vault_v2`. Salt and IV are random per save. There is no recovery if the master password is lost.

---

## Getting started

```bash
npm install
npm run dev      # dev server
npm run build    # production build
npm run preview  # preview the build
npm run lint     # eslint
```

---

## Project structure

```
├── blog-posts/                  # 100 educational markdown articles
├── public/
│   ├── data/
│   │   ├── eff_wordlist.txt     # EFF Diceware list, 7,776 words
│   │   └── common-passwords.txt # top 9,999 leaked passwords
│   ├── .htaccess
│   └── favicon.svg
├── scripts/
│   └── generate-blog-posts.js   # Blog post generator
├── src/
│   ├── App.jsx                  # Shell: tabs, boot gate, lockdown, panels
│   ├── main.jsx
│   ├── index.css                # Tailwind + design system + tab/hero styles
│   ├── lib/
│   │   ├── security.js          # Entropy, charset (Unicode), grade, HIBP, generator, audit
│   │   ├── common-passwords.js  # Lazy top-9,999 offline check
│   │   ├── passphrase.js        # Diceware generator (EFF list)
│   │   ├── policy.js            # Policy rule checker
│   │   ├── breach.js            # Email breach: HIBP key + no-key provider
│   │   ├── md5.js               # MD5 for the hash lab
│   │   ├── vault.js             # AES-GCM + PBKDF2 vault, legacy import
│   │   ├── totp.js              # RFC 6238 TOTP + otpauth parser
│   │   ├── similarity.js        # Incremental pattern helpers
│   │   └── blog.js              # Blog loader + categories
│   └── components/
│       ├── Header.jsx, Footer.jsx, TabBar.jsx, BootSequence.jsx
│       ├── Analyzer.jsx (hero), Metrics.jsx, HashDisplay.jsx, HibpCheck.jsx
│       ├── Generator.jsx, PassphraseGenerator.jsx, PinGenerator.jsx, BulkGenerator.jsx
│       ├── Vault.jsx, ComparisonMatrix.jsx, BatchAudit.jsx, PolicyTester.jsx
│       ├── BreachEmailCheck.jsx, HashPlayground.jsx
│       ├── TotpWidget.jsx, TotpImport.jsx, TwoFactorQuiz.jsx
│       ├── DictAttack.jsx, SimilarityMonitor.jsx, EntropyWaveform.jsx
│       ├── StrengthChart.jsx, ShareCard.jsx, DiagnosticExport.jsx
│       ├── EmbedWidget.jsx, ClipboardProtection.jsx, HotkeyHud.jsx
│       ├── Lockdown.jsx
│       └── Blog.jsx, PostPage.jsx
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
├── eslint.config.js
└── package.json
```

---

## Keyboard and security behaviour

| Key / action | Effect |
|---|---|
| `Shift+H` | Toggle the hotkey HUD |
| `Escape` | Panic: clear the password and reset the attack speed |
| `F12`, `Ctrl+Shift+I/J/C`, `Ctrl+U/S/P` | Blocked; devtools attempts trigger the lockdown screen |

- **Lockdown** shows a fake IP, a fake fingerprint and a 7-day countdown. It is a client-side deterrent only. Nothing is sent anywhere. Use **CONTINUE AS DEMO** to clear the fake ban.
- DevTools detection uses a window-size check and a `debugger` timing trap. Automated browsers and open devtools will trigger it, so a headless or scripted preview can be locked out. That is expected.
- Right-click is disabled. Labels are not selectable; inputs and outputs are.

---

## Educational notice

> This tool is for educational and ethical use only. IP blocking, logging and bans are simulated. No plaintext password is logged or sent to any server.

## License

Private project. All rights reserved.
